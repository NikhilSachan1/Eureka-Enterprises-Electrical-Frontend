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
  DrawerService,
  LoadingService,
  NotificationService,
} from '@shared/services';
import {
  EButtonActionType,
  EDrawerSize,
  ESkeletonVariant,
  IPageHeaderConfig,
} from '@shared/types';
import { ECandidateApplicationStatus } from '@features/career-portal/types/candidate-application.enum';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { StatusTagComponent } from '@shared/components/status-tag/status-tag.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { TestAnswersJobApplicationComponent } from '../test-answers-job-application/test-answers-job-application.component';
import { JobApplicationService } from '../../services/job-application.service';
import { JobApplicationTestService } from '../../services/job-application-test.service';
import {
  JOB_APPLICATION_ACTION_CONFIG_MAP,
  JOB_APPLICATION_TEST_ACTION_CONFIG_MAP,
} from '../../config';
import {
  JOB_APPLICATION_CLOSURE_TEXT,
  JOB_APPLICATION_DETAIL_SKELETON,
  JOB_APPLICATION_MESSAGES,
  JOB_APPLICATION_SEND_TEST_ACTION,
  JOB_APPLICATION_TEST_ACTIONS,
  JOB_APPLICATION_TEST_MESSAGES,
} from '../../constants';
import { IJobApplicationTestDto } from '../../types/job-application-test.dto';
import {
  IJobApplicationTestAction,
  IJobApplicationTestView,
} from '../../types/job-application-test.interface';
import {
  canSendAnotherTest,
  hasPassedTest,
  toJobApplicationTestView,
} from '../../utils/job-application-test.util';
import {
  IJobApplicationDetailView,
  IJobApplicationMoveAction,
} from '../../types/job-application.interface';
import { toJobApplicationDetailView } from '../../utils/job-application.util';

/** One application: the profile as the candidate sent it, its files, history and HR's moves. */
@Component({
  selector: 'app-get-job-application-detail',
  imports: [
    NgClass,
    PageHeaderComponent,
    StatusTagComponent,
    ButtonComponent,
    SkeletonComponent,
  ],
  templateUrl: './get-job-application-detail.component.html',
  styleUrl: './get-job-application-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetJobApplicationDetailComponent implements OnInit {
  private readonly jobApplicationService = inject(JobApplicationService);
  private readonly testService = inject(JobApplicationTestService);
  private readonly appConfigurationService = inject(AppConfigurationService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly permissionService = inject(AppPermissionService);
  private readonly loadingService = inject(LoadingService);
  private readonly drawerService = inject(DrawerService);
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

  protected readonly ESkeletonVariant = ESkeletonVariant;
  protected readonly skeletonTiles = JOB_APPLICATION_DETAIL_SKELETON.TILES;
  protected readonly skeletonCards = JOB_APPLICATION_DETAIL_SKELETON.CARDS;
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

  protected readonly testMessages = JOB_APPLICATION_TEST_MESSAGES;
  protected readonly sendTestAction = JOB_APPLICATION_SEND_TEST_ACTION;
  protected readonly testActions = JOB_APPLICATION_TEST_ACTIONS;
  protected readonly closureText = JOB_APPLICATION_CLOSURE_TEXT;
  private readonly tests = signal<IJobApplicationTestDto[]>([]);
  protected readonly isLoadingTests = signal(true);
  protected readonly testViews = computed(() =>
    this.tests().map(toJobApplicationTestView)
  );
  /** Shortlisted, and no test is waiting on the candidate or on HR. */
  protected readonly canSendTest = computed(
    () =>
      this.canChangeStatus() &&
      this.detail()?.status === ECandidateApplicationStatus.SHORTLISTED &&
      canSendAnotherTest(this.tests())
  );
  protected readonly isShortlisted = computed(
    () => this.detail()?.status === ECandidateApplicationStatus.SHORTLISTED
  );
  protected readonly hasPassedTest = computed(() =>
    hasPassedTest(this.tests())
  );

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.loadTests();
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

  private loadTests(): void {
    this.isLoadingTests.set(true);
    this.testService
      .getTests(this.applicationId())
      .pipe(
        finalize(() => this.isLoadingTests.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: tests => this.tests.set(tests),
        error: error => this.logger.error('Could not load the tests', error),
      });
  }

  protected onSendTest(): void {
    this.openTestDialog(EButtonActionType.ADD, null);
  }

  protected onTestAction(
    action: IJobApplicationTestAction,
    test: IJobApplicationTestView
  ): void {
    this.openTestDialog(action.actionType, test);
  }

  /** The answer sheet opens in a side drawer, so the page stays short. */
  protected openAnswers(test: IJobApplicationTestView): void {
    const candidateName = this.detail()?.candidateName ?? '';
    this.drawerService.showDrawer(TestAnswersJobApplicationComponent, {
      header:
        JOB_APPLICATION_TEST_MESSAGES.ANSWERS_DRAWER.HEADER(candidateName),
      subtitle: JOB_APPLICATION_TEST_MESSAGES.ANSWERS_DRAWER.SUBTITLE,
      size: EDrawerSize.LARGE,
      componentData: { test, candidateName },
    });
  }

  private openTestDialog(
    actionType: EButtonActionType,
    test: IJobApplicationTestView | null
  ): void {
    const view = this.detail();
    if (!view) {
      return;
    }
    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      JOB_APPLICATION_TEST_ACTION_CONFIG_MAP[actionType],
      null,
      false,
      false,
      {
        selectedRecord: [
          {
            applicationId: view.id,
            candidateName: view.candidateName,
            jobTitle: view.jobTitle,
            test,
          },
        ],
        dialogActionType: actionType,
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
