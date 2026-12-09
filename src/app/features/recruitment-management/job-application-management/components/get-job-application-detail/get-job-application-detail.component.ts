import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgClass } from '@angular/common';
import { finalize } from 'rxjs';
import { AppPermissionService, LoggerService } from '@core/services';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import {
  AppConfigurationService,
  ConfirmationDialogService,
  LoadingService,
  NotificationService,
} from '@shared/services';
import { IPageHeaderConfig } from '@shared/types';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { StatusTagComponent } from '@shared/components/status-tag/status-tag.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { JobApplicationService } from '../../services/job-application.service';
import { JOB_APPLICATION_ACTION_CONFIG_MAP } from '../../config';
import { JOB_APPLICATION_MESSAGES } from '../../constants';
import {
  IJobApplicationDetailView,
  IJobApplicationMoveAction,
} from '../../types/job-application.interface';
import { toJobApplicationDetailView } from '../../utils/job-application.util';

/** One application: the profile as the candidate sent it, its files, history and HR's moves. */
@Component({
  selector: 'app-get-job-application-detail',
  imports: [NgClass, PageHeaderComponent, StatusTagComponent, ButtonComponent],
  templateUrl: './get-job-application-detail.component.html',
  styleUrl: './get-job-application-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetJobApplicationDetailComponent implements OnInit {
  private readonly jobApplicationService = inject(JobApplicationService);
  private readonly appConfigurationService = inject(AppConfigurationService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly permissionService = inject(AppPermissionService);
  private readonly loadingService = inject(LoadingService);
  private readonly notificationService = inject(NotificationService);
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);

  /** Route param, bound by withComponentInputBinding. */
  readonly applicationId = input.required<string>();

  protected readonly pageHeaderConfig: IPageHeaderConfig = {
    title: 'Application',
    subtitle:
      'The profile as the candidate sent it, with its files and history.',
    showGoBackButton: true,
  };

  protected readonly isLoading = signal(true);
  protected readonly hasLoadFailed = signal(false);
  protected readonly photoUrl = signal<string | null>(null);
  private readonly detail = signal<IJobApplicationDetailView | null>(null);

  protected readonly view = computed(() => this.detail());
  protected readonly canChangeStatus = computed(() =>
    this.permissionService.hasPermission(
      APP_PERMISSION.JOB_APPLICATION.CHANGE_STATUS
    )
  );

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.isLoading.set(true);
    this.hasLoadFailed.set(false);
    this.jobApplicationService
      .getJobApplicationById(this.applicationId())
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: detail => {
          const view = toJobApplicationDetailView(detail, {
            degrees: this.appConfigurationService.degrees(),
            branches: this.appConfigurationService.branches(),
            genders: this.appConfigurationService.genders(),
            bloodGroups: this.appConfigurationService.bloodGroups(),
            bankNames: this.appConfigurationService.bankNames(),
          });
          this.detail.set(view);
          this.loadPhoto(view.photoDocumentId);
        },
        error: error => {
          this.hasLoadFailed.set(true);
          this.logger.error('Could not load the application', error);
        },
      });
  }

  protected onMove(move: IJobApplicationMoveAction): void {
    const view = this.detail();
    if (!view) {
      return;
    }
    this.confirmationDialogService.showConfirmationDialog(
      move.actionType,
      JOB_APPLICATION_ACTION_CONFIG_MAP[move.actionType],
      null,
      false,
      false,
      {
        selectedRecord: [
          {
            id: view.id,
            candidateName: view.candidateName,
            jobTitle: view.jobTitle,
            status: view.status,
          },
        ],
        dialogActionType: move.actionType,
        onSuccess: () => this.load(),
      }
    );
  }

  /** Opens a file in a new tab through a short-lived link. */
  protected openDocument(documentId: string): void {
    // Opened first so the browser does not block it as a pop-up.
    const tab = window.open('', '_blank');
    this.loadingService.show(JOB_APPLICATION_MESSAGES.LOADING.FILE);
    this.jobApplicationService
      .getDocumentUrl(this.applicationId(), documentId)
      .pipe(
        finalize(() => this.loadingService.hide()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ({ url }) => {
          if (tab) {
            tab.location.href = url;
          } else {
            window.open(url, '_blank', 'noopener');
          }
        },
        error: error => {
          tab?.close();
          this.notificationService.error(JOB_APPLICATION_MESSAGES.ERROR.FILE);
          this.logger.error('Could not open the application file', error);
        },
      });
  }

  private loadPhoto(documentId: string | null): void {
    this.photoUrl.set(null);
    if (!documentId) {
      return;
    }
    this.jobApplicationService
      .getDocumentUrl(this.applicationId(), documentId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ url }) => this.photoUrl.set(url),
        error: error =>
          this.logger.warn('Could not load the candidate photo', error),
      });
  }
}
