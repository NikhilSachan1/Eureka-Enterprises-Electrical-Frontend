import { ECandidateTestStatus } from '@features/recruitment-shared/types/candidate-test.enum';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { ESkeletonVariant } from '@shared/types';
import { EmptyMessagesComponent } from '@shared/components/empty-messages/empty-messages.component';
import { DetailCardJobApplicationComponent } from '@features/recruitment-shared/components/detail-card-job-application/detail-card-job-application.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import {
  JOB_APPLICATION_SEND_TEST_ACTION,
  JOB_APPLICATION_TEST_ACTIONS,
  JOB_APPLICATION_TEST_MESSAGES,
  JOB_APPLICATION_TEST_PANEL_TEXT,
  JOB_APPLICATION_VIEW_ANSWERS_ACTION,
} from '../../constants/job-application-test.constants';
import {
  JOB_APPLICATION_SKIP_BUTTON,
  JOB_APPLICATION_SKIP_DIALOG_TYPE,
} from '../../constants/job-application-skip.constants';
import { EJobApplicationSkipStage } from '../../types/job-application.enum';
import { mergeWithSkips } from '../../utils/job-application-skip.util';
import { IJobApplicationSkipCard } from '../../types/job-application.interface';
import {
  IJobApplicationTestAction,
  IJobApplicationTestActionEvent,
  IJobApplicationTestView,
} from '../../types/job-application-test.interface';

/** The MCQ Test tab: one card per test, newest first; the buttons sit on the latest one. */
@Component({
  selector: 'app-tests-job-application',
  imports: [
    ButtonComponent,
    SkeletonComponent,
    EmptyMessagesComponent,
    DetailCardJobApplicationComponent,
  ],
  templateUrl: './tests-job-application.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestsJobApplicationComponent {
  /** Newest first. */
  readonly tests = input.required<IJobApplicationTestView[]>();
  readonly isLoading = input(false);
  readonly canManage = input(false);
  readonly canSend = input(false);
  readonly isBeforeShortlist = input(false);
  readonly hasPassedTest = input(false);
  /** HR can go on without a test. */
  readonly canSkip = input(false);
  /** Every time HR skipped the test; shown among the tests by date. */
  readonly skipCards = input<IJobApplicationSkipCard[]>([]);
  readonly send = output<void>();
  readonly skip = output<void>();
  readonly action = output<IJobApplicationTestActionEvent>();
  readonly answers = output<IJobApplicationTestView>();

  protected readonly ESkeletonVariant = ESkeletonVariant;
  protected readonly ECandidateTestStatus = ECandidateTestStatus;
  protected readonly text = JOB_APPLICATION_TEST_PANEL_TEXT;
  protected readonly messages = JOB_APPLICATION_TEST_MESSAGES;
  protected readonly sendAction = JOB_APPLICATION_SEND_TEST_ACTION;
  protected readonly viewAnswers = JOB_APPLICATION_VIEW_ANSWERS_ACTION;
  protected readonly skipButton =
    JOB_APPLICATION_SKIP_BUTTON[EJobApplicationSkipStage.TEST];
  protected readonly skipDialogType = JOB_APPLICATION_SKIP_DIALOG_TYPE;

  protected readonly latest = computed(() => this.tests()[0] ?? null);
  /** Tests and skips together, newest first. */
  protected readonly entries = computed(() =>
    mergeWithSkips(this.tests(), test => test.sentAt, this.skipCards())
  );
  /** The buttons the latest test offers HR. */
  protected readonly latestActions = computed<IJobApplicationTestAction[]>(
    () => {
      const test = this.latest();
      if (!test || !this.canManage()) {
        return [];
      }
      const all = JOB_APPLICATION_TEST_ACTIONS;
      return [
        ...(test.canDecide ? [all.PASS, all.FAIL] : []),
        ...(test.canChangeResult ? [all.CHANGE_RESULT] : []),
        ...(test.canCancel ? [all.CANCEL] : []),
      ];
    }
  );

  protected onAction(
    action: IJobApplicationTestAction,
    test: IJobApplicationTestView
  ): void {
    this.action.emit({ action, test });
  }
}
