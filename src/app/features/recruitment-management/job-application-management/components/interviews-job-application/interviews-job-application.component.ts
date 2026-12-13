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
import { ConfirmationDialogService } from '@shared/services';
import { ESkeletonVariant } from '@shared/types';
import { ECandidateApplicationStatus } from '@features/recruitment-shared/types/candidate-application.enum';
import { EmptyMessagesComponent } from '@shared/components/empty-messages/empty-messages.component';
import { DetailCardJobApplicationComponent } from '@features/recruitment-shared/components/detail-card-job-application/detail-card-job-application.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { JobApplicationInterviewService } from '../../services/job-application-interview.service';
import { JOB_APPLICATION_INTERVIEW_ACTION_CONFIG_MAP } from '../../config/dialog/job-application-interview-action.config';
import {
  JOB_APPLICATION_INTERVIEW_ACTION_BUTTONS,
  JOB_APPLICATION_INTERVIEW_DIALOG_TYPE,
  JOB_APPLICATION_INTERVIEW_MESSAGES,
  JOB_APPLICATION_INTERVIEW_SCHEDULABLE_STATUSES,
} from '../../constants/job-application-interview.constants';
import {
  JOB_APPLICATION_SKIP_BUTTON,
  JOB_APPLICATION_SKIP_DIALOG_TYPE,
} from '../../constants/job-application-skip.constants';
import { IJobApplicationSkipCard } from '../../types/job-application.interface';
import { mergeWithSkips } from '../../utils/job-application-skip.util';
import {
  EJobApplicationInterviewAction,
  EJobApplicationSkipStage,
} from '../../types/job-application.enum';
import { IJobApplicationInterviewDto } from '../../types/job-application-interview.dto';
import { IJobApplicationInterviewView } from '../../types/job-application-interview.interface';
import {
  canScheduleNextRound,
  toJobApplicationInterviewView,
} from '../../utils/job-application-interview.util';

/** The interview rounds of one application, with HR's buttons; sits on the detail page. */
@Component({
  selector: 'app-interviews-job-application',
  imports: [
    ButtonComponent,
    SkeletonComponent,
    EmptyMessagesComponent,
    DetailCardJobApplicationComponent,
  ],
  templateUrl: './interviews-job-application.component.html',
  styleUrl: './interviews-job-application.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InterviewsJobApplicationComponent implements OnInit {
  private readonly interviewService = inject(JobApplicationInterviewService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);

  readonly applicationId = input.required<string>();
  readonly candidateName = input.required<string>();
  readonly jobTitle = input.required<string>();
  readonly applicationStatus = input.required<ECandidateApplicationStatus>();
  readonly canManage = input(false);
  /** An MCQ test is waiting on the candidate or on HR. */
  readonly hasOpenTest = input(false);
  /** The latest MCQ test was failed. */
  readonly hasFailedTest = input(false);
  /** The MCQ test was passed or skipped: interviews come after it. */
  readonly isTestCleared = input(true);
  /** HR can go on to the offer without another round. */
  readonly canSkip = input(false);
  /** The interviews were skipped and no round was scheduled since. */
  /** Every time HR skipped the interviews; shown among the rounds by date. */
  readonly skipCards = input<IJobApplicationSkipCard[]>([]);
  readonly skip = output<void>();
  /** Something changed: the page reloads the status and history. */
  readonly changed = output<void>();
  /** The rounds, oldest first, each time they load: the page uses them for "what now". */
  readonly interviewsLoaded = output<IJobApplicationInterviewDto[]>();

  protected readonly ESkeletonVariant = ESkeletonVariant;
  protected readonly messages = JOB_APPLICATION_INTERVIEW_MESSAGES;
  protected readonly dialogType = JOB_APPLICATION_INTERVIEW_DIALOG_TYPE;
  protected readonly skipButton =
    JOB_APPLICATION_SKIP_BUTTON[EJobApplicationSkipStage.INTERVIEW];
  protected readonly skipDialogType = JOB_APPLICATION_SKIP_DIALOG_TYPE;
  protected readonly scheduleButton =
    JOB_APPLICATION_INTERVIEW_ACTION_BUTTONS[
      EJobApplicationInterviewAction.SCHEDULE
    ];
  protected readonly isLoading = signal(true);
  private readonly interviews = signal<IJobApplicationInterviewDto[]>([]);
  /** Newest round first. */
  protected readonly views = computed(() =>
    [...this.interviews()]
      .reverse()
      .map(round => toJobApplicationInterviewView(round))
  );
  /** Rounds and skips together, newest first. */
  protected readonly entries = computed(() =>
    mergeWithSkips(this.views(), round => round.createdAt, this.skipCards())
  );
  private readonly isSchedulableStatus = computed(() =>
    JOB_APPLICATION_INTERVIEW_SCHEDULABLE_STATUSES.includes(
      this.applicationStatus()
    )
  );
  protected readonly hasOpenRound = computed(
    () => !canScheduleNextRound(this.interviews())
  );
  protected readonly canSchedule = computed(
    () =>
      this.canManage() &&
      this.isSchedulableStatus() &&
      this.isTestCleared() &&
      !this.hasOpenTest() &&
      !this.hasFailedTest() &&
      !this.hasOpenRound()
  );
  /** Why the schedule button is missing, when HR could otherwise use it. */
  protected readonly blockedReason = computed(() => {
    if (!this.canManage()) {
      return null;
    }
    if (!this.isSchedulableStatus()) {
      const status = this.applicationStatus();
      return status === ECandidateApplicationStatus.APPLIED ||
        status === ECandidateApplicationStatus.IN_REVIEW
        ? this.messages.SHORTLIST_FIRST
        : null;
    }
    if (this.hasOpenTest()) {
      return this.messages.TEST_OPEN;
    }
    if (!this.isTestCleared()) {
      return this.messages.TEST_FIRST;
    }
    if (this.hasFailedTest()) {
      return this.messages.TEST_FAILED;
    }
    return this.hasOpenRound() ? this.messages.ROUND_OPEN : null;
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading.set(true);
    this.interviewService
      .getInterviews(this.applicationId())
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: interviews => {
          this.interviews.set(interviews);
          this.interviewsLoaded.emit(interviews);
        },
        error: error =>
          this.logger.error('Could not load the interviews', error),
      });
  }

  protected onSchedule(): void {
    this.openDialog(EJobApplicationInterviewAction.SCHEDULE, null);
  }

  protected onAction(
    action: EJobApplicationInterviewAction,
    view: IJobApplicationInterviewView
  ): void {
    this.openDialog(action, view);
  }

  private openDialog(
    action: EJobApplicationInterviewAction,
    view: IJobApplicationInterviewView | null
  ): void {
    const interview = view
      ? (this.interviews().find(item => item.id === view.id) ?? null)
      : null;
    this.confirmationDialogService.showConfirmationDialog(
      JOB_APPLICATION_INTERVIEW_DIALOG_TYPE[action],
      JOB_APPLICATION_INTERVIEW_ACTION_CONFIG_MAP[action],
      null,
      false,
      false,
      {
        selectedRecord: [
          {
            applicationId: this.applicationId(),
            candidateName: this.candidateName(),
            jobTitle: this.jobTitle(),
            interview,
            view,
          },
        ],
        interviewAction: action,
        onSuccess: () => {
          this.load();
          this.changed.emit();
        },
      }
    );
  }
}
