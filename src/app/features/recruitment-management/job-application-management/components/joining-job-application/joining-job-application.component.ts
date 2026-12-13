import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { LoggerService } from '@core/services';
import {
  ConfirmationDialogService,
  GalleryService,
  LoadingService,
  NotificationService,
} from '@shared/services';
import { ESkeletonVariant } from '@shared/types';
import { ButtonComponent } from '@shared/components/button/button.component';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { EmptyMessagesComponent } from '@shared/components/empty-messages/empty-messages.component';
import { DetailCardJobApplicationComponent } from '@features/recruitment-shared/components/detail-card-job-application/detail-card-job-application.component';
import { JobApplicationJoiningService } from '../../services/job-application-joining.service';
import { JOB_APPLICATION_JOINING_ACTION_CONFIG_MAP } from '../../config/dialog/job-application-joining-action.config';
import {
  JOB_APPLICATION_JOINING_ACTION_BUTTONS,
  JOB_APPLICATION_JOINING_DIALOG_TYPE,
  JOB_APPLICATION_JOINING_MESSAGES,
} from '../../constants/job-application-joining.constants';
import { EJobApplicationJoiningAction } from '../../types/job-application.enum';
import { IJobApplicationJoiningPanelDto } from '../../types/job-application-joining.dto';
import { IJobApplicationJoiningActionButton } from '../../types/job-application-joining.interface';
import { toJobApplicationJoiningView } from '../../utils/job-application-joining.util';

/** The joining letter of one application, and the joining that makes the candidate an employee. */
@Component({
  selector: 'app-joining-job-application',
  imports: [
    ButtonComponent,
    SkeletonComponent,
    EmptyMessagesComponent,
    DetailCardJobApplicationComponent,
  ],
  templateUrl: './joining-job-application.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JoiningJobApplicationComponent implements OnInit {
  private readonly joiningService = inject(JobApplicationJoiningService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly galleryService = inject(GalleryService);
  private readonly loadingService = inject(LoadingService);
  private readonly notificationService = inject(NotificationService);
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);

  readonly applicationId = input.required<string>();
  readonly candidateName = input.required<string>();
  readonly jobTitle = input.required<string>();
  readonly canManage = input(false);
  /** Something changed: the page reloads the status and history. */
  readonly changed = output<void>();
  /** The panel each time it loads: the page uses it for the stage card and "what now". */
  readonly joiningLoaded = output<IJobApplicationJoiningPanelDto>();

  protected readonly ESkeletonVariant = ESkeletonVariant;
  protected readonly messages = JOB_APPLICATION_JOINING_MESSAGES;
  protected readonly dialogType = JOB_APPLICATION_JOINING_DIALOG_TYPE;
  protected readonly isLoading = signal(true);
  private readonly panel = signal<IJobApplicationJoiningPanelDto | null>(null);
  protected readonly view = computed(() => {
    const panel = this.panel();
    return panel ? toJobApplicationJoiningView(panel) : null;
  });
  /** Before the letter goes out: preview the draft any time, send it from the joining day. */
  protected readonly sendActions = computed<
    IJobApplicationJoiningActionButton[]
  >(() => {
    const buttons = JOB_APPLICATION_JOINING_ACTION_BUTTONS;
    const view = this.view();
    if (!this.canManage() || !view) {
      return [];
    }
    return [
      ...(view.canPreview
        ? [buttons[EJobApplicationJoiningAction.PREVIEW]]
        : []),
      ...(view.canSend ? [buttons[EJobApplicationJoiningAction.SEND]] : []),
    ];
  });
  /** On the letter card: open it, and mark the joining once it is due. */
  protected readonly cardActions = computed<
    IJobApplicationJoiningActionButton[]
  >(() => {
    const buttons = JOB_APPLICATION_JOINING_ACTION_BUTTONS;
    const view = this.view();
    const lockedReason = view?.markJoinedLockedReason ?? null;
    const markJoined = buttons[EJobApplicationJoiningAction.MARK_JOINED];
    return [
      buttons[EJobApplicationJoiningAction.VIEW],
      // Before the joining date it shows, switched off, with the date it opens.
      ...(this.canManage() && (view?.canMarkJoined || lockedReason)
        ? [
            lockedReason
              ? { ...markJoined, disabledReason: lockedReason }
              : markJoined,
          ]
        : []),
    ];
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading.set(true);
    this.joiningService
      .getPanel(this.applicationId())
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: panel => {
          this.panel.set(panel);
          this.joiningLoaded.emit(panel);
        },
        error: error => {
          this.notificationService.error(this.messages.ERROR.LOAD);
          this.logger.error('Could not load the appointment letter', error);
        },
      });
  }

  protected onAction(action: EJobApplicationJoiningAction): void {
    if (
      action === EJobApplicationJoiningAction.PREVIEW ||
      action === EJobApplicationJoiningAction.VIEW
    ) {
      this.openLetter(action === EJobApplicationJoiningAction.PREVIEW);
      return;
    }
    if (action === EJobApplicationJoiningAction.MARK_JOINED) {
      // Someone may have added an employee meanwhile: show the code free right now.
      this.loadingService.show(this.messages.LOADING.PANEL);
      this.joiningService
        .getPanel(this.applicationId())
        .pipe(
          finalize(() => this.loadingService.hide()),
          takeUntilDestroyed(this.destroyRef)
        )
        .subscribe({
          next: panel => {
            this.panel.set(panel);
            this.joiningLoaded.emit(panel);
            if (panel.canMarkJoined) {
              this.openDialog(action, panel);
            }
          },
          error: error => {
            this.notificationService.error(this.messages.ERROR.LOAD);
            this.logger.error('Could not load the appointment letter', error);
          },
        });
      return;
    }
    const panel = this.panel();
    if (panel) {
      this.openDialog(action, panel);
    }
  }

  private openDialog(
    action: EJobApplicationJoiningAction,
    panel: IJobApplicationJoiningPanelDto
  ): void {
    const config = JOB_APPLICATION_JOINING_ACTION_CONFIG_MAP[action];
    if (!config) {
      return;
    }
    this.confirmationDialogService.showConfirmationDialog(
      JOB_APPLICATION_JOINING_DIALOG_TYPE[action],
      config,
      null,
      false,
      false,
      {
        selectedRecord: [
          {
            applicationId: this.applicationId(),
            candidateName: this.candidateName(),
            jobTitle: this.jobTitle(),
            panel,
          },
        ],
        joiningAction: action,
        onSuccess: () => {
          this.load();
          this.changed.emit();
        },
      }
    );
  }

  /** The letter PDF (or the draft before it is sent) opens in the shared gallery. */
  private openLetter(isDraft: boolean): void {
    const ref = this.panel()?.joining?.refNumber ?? '';
    this.loadingService.show(this.messages.LOADING.LETTER);
    this.joiningService
      .getLetter(this.applicationId())
      .pipe(
        finalize(() => this.loadingService.hide()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ({ url }) =>
          this.galleryService.show([
            {
              mediaKey: isDraft
                ? this.messages.DRAFT_FILE
                : this.messages.LETTER_FILE(ref),
              actualMediaUrl: url,
            },
          ]),
        error: error => {
          this.notificationService.error(this.messages.ERROR.LETTER);
          this.logger.error('Could not open the appointment letter', error);
        },
      });
  }
}
