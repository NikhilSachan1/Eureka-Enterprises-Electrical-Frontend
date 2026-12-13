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
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import {
  catchError,
  debounceTime,
  EMPTY,
  finalize,
  interval,
  Subject,
  switchMap,
} from 'rxjs';
import { LoggerService } from '@core/services';
import {
  ConfirmationDialogService,
  NotificationService,
} from '@shared/services';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { EButtonActionType, ESkeletonVariant } from '@shared/types';
import { CAREER_TEST_LEAVE_DIALOG_CONFIG } from '../../config/dialog/career-confirm.config';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import {
  CAREER_TEST_AUTOSAVE_DELAY_MS,
  CAREER_TEST_CLOSED_HTTP_STATUS,
  CAREER_TEST_KEYS,
  CAREER_TEST_MESSAGES,
  CAREER_TEST_MS_PER_SECOND,
  CAREER_TEST_STATUS_META,
  CAREER_TEST_WARNING_SECONDS,
} from '../../constants';
import { CandidateTestService } from '../../services/candidate-test.service';
import { ICandidateTestViewDto } from '../../types/candidate-test.dto';
import { ECandidateTestStatus } from '@features/recruitment-shared/types/candidate-test.enum';
import {
  ICareerLeaveCheck,
  ICareerTestQuestionView,
} from '../../types/candidate.interface';
import { CareerTestAnswersComponent } from '../career-test-answers/career-test-answers.component';
import {
  autoSubmitMessage,
  toAutoSubmitNotice,
  formatCountdown,
  toTestActionNote,
  toTestQuestionViews,
  toggleTestAnswer,
} from '../../utils/candidate-test.util';

/** `/career/tests/:testId`: rules, then the timed questions one at a time, then the score. */
@Component({
  selector: 'app-career-test',
  imports: [NgClass, RouterLink, SkeletonComponent, CareerTestAnswersComponent],
  host: {
    '(document:keydown)': 'onKeydown($event)',
    '(document:visibilitychange)': 'onVisibilityChange()',
    '(window:beforeunload)': 'onBeforeUnload($event)',
  },
  templateUrl: './career-test.component.html',
  styleUrl: './career-test.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CareerTestComponent implements OnInit, ICareerLeaveCheck {
  private readonly testService = inject(CandidateTestService);
  private readonly notificationService = inject(NotificationService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);

  /** Route param, bound by withComponentInputBinding. */
  readonly testId = input.required<string>();

  protected readonly statuses = ECandidateTestStatus;
  protected readonly ESkeletonVariant = ESkeletonVariant;
  protected readonly messages = CAREER_TEST_MESSAGES;
  protected readonly applicationsLink = [
    '/',
    ROUTE_BASE_PATHS.CAREER.BASE,
    ROUTES.CAREER.APPLICATIONS,
  ];

  protected readonly test = signal<ICandidateTestViewDto | null>(null);
  protected readonly isLoading = signal(true);
  protected readonly hasLoadFailed = signal(false);
  protected readonly isStarting = signal(false);
  protected readonly isSubmitting = signal(false);
  protected readonly isConfirmingSubmit = signal(false);
  protected readonly answers = signal<Record<string, number[]>>({});
  protected readonly isSaving = signal(false);
  protected readonly hasSaveFailed = signal(false);

  /** Server time minus this browser's time, so a wrong clock cannot change the deadline. */
  private clockOffsetMs = 0;
  private readonly now = signal(Date.now());
  private readonly saveRequests = new Subject<void>();

  protected readonly statusMeta = computed(() => {
    const test = this.test();
    return test ? CAREER_TEST_STATUS_META[test.status] : null;
  });
  protected readonly questions = computed(() => {
    const test = this.test();
    return test ? toTestQuestionViews(test) : [];
  });
  /** The question on screen. */
  protected readonly currentIndex = signal(0);
  protected readonly currentQuestion = computed(
    () => this.questions()[this.currentIndex()] ?? null
  );
  /** The same question as a one-item list, so the card is rebuilt (and animates) on each move. */
  protected readonly visibleQuestions = computed(() => {
    const question = this.currentQuestion();
    return question ? [question] : [];
  });
  protected readonly isFirstQuestion = computed(
    () => this.currentIndex() === 0
  );
  protected readonly isLastQuestion = computed(
    () => this.currentIndex() >= this.questions().length - 1
  );
  protected readonly unansweredNumbers = computed(() =>
    this.questions()
      .filter(question => !this.isAnswered(question.id))
      .map(question => question.number)
  );
  protected readonly answeredCount = computed(
    () =>
      Object.values(this.answers()).filter(indexes => indexes.length > 0).length
  );
  protected readonly unansweredCount = computed(
    () => this.questions().length - this.answeredCount()
  );
  protected readonly remainingSeconds = computed(() => {
    const deadline = this.test()?.deadlineAt;
    if (!deadline) {
      return 0;
    }
    return (
      (new Date(deadline).getTime() - (this.now() + this.clockOffsetMs)) /
      CAREER_TEST_MS_PER_SECOND
    );
  });
  /** Share of the time still left, 0–100, for the bar under the timer. */
  protected readonly timeLeftPercent = computed(() => {
    const total = (this.test()?.durationMinutes ?? 0) * 60;
    return total
      ? Math.max(0, Math.min(100, (this.remainingSeconds() / total) * 100))
      : 0;
  });
  protected readonly answeredPercent = computed(() => {
    const total = this.questions().length;
    return total ? (this.answeredCount() / total) * 100 : 0;
  });
  protected readonly countdown = computed(() =>
    formatCountdown(this.remainingSeconds())
  );
  protected readonly isTimeLow = computed(
    () => this.remainingSeconds() <= CAREER_TEST_WARNING_SECONDS
  );
  protected readonly isInProgress = computed(
    () => this.test()?.status === ECandidateTestStatus.IN_PROGRESS
  );
  protected readonly isScored = computed(() => {
    const test = this.test();
    return !!test && test.score !== null;
  });

  /** The pass, fail or cancel note, with who took the action and when. */
  protected readonly actionNote = computed(() => {
    const test = this.test();
    return test ? toTestActionNote(test) : null;
  });
  /** Why the test was submitted for the candidate, under the score. */
  /** Why and when the test was submitted for the candidate. */
  protected readonly autoSubmitNotice = computed(() => {
    const test = this.test();
    return test ? toAutoSubmitNotice(test) : null;
  });
  protected readonly autoSubmitMessage = computed(() =>
    autoSubmitMessage(this.test()?.autoSubmitReason ?? null)
  );
  /** Times the candidate left the tab during this test; HR sees the same number. */
  protected readonly awayCount = signal(0);
  ngOnInit(): void {
    this.load();
    interval(CAREER_TEST_MS_PER_SECOND)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.tick());
    this.saveRequests
      .pipe(
        debounceTime(CAREER_TEST_AUTOSAVE_DELAY_MS),
        switchMap(() => {
          this.isSaving.set(true);
          return this.testService
            .saveAnswers(this.testId(), { answers: this.answers() })
            .pipe(
              finalize(() => this.isSaving.set(false)),
              catchError((error: unknown) => {
                this.onSaveFailed(error);
                return EMPTY;
              })
            );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => this.hasSaveFailed.set(false));
  }

  protected load(): void {
    this.isLoading.set(true);
    this.hasLoadFailed.set(false);
    this.testService
      .get(this.testId())
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: test => this.show(test),
        error: (error: unknown) => {
          this.hasLoadFailed.set(true);
          this.logger.error('Could not load the test', error);
        },
      });
  }

  protected start(): void {
    this.isStarting.set(true);
    this.testService
      .start(this.testId())
      .pipe(
        finalize(() => this.isStarting.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: test => this.show(test),
        error: (error: unknown) => {
          this.logger.error('Could not start the test', error);
          this.load();
        },
      });
  }

  protected choose(
    question: ICareerTestQuestionView,
    optionIndex: number
  ): void {
    if (!this.isInProgress() || this.isSubmitting()) {
      return;
    }
    this.answers.update(answers => ({
      ...answers,
      [question.id]: toggleTestAnswer(
        answers[question.id],
        optionIndex,
        question.isMultiple
      ),
    }));
    this.saveRequests.next();
  }

  protected goTo(index: number): void {
    const last = this.questions().length - 1;
    this.currentIndex.set(Math.min(last, Math.max(0, index)));
    this.isConfirmingSubmit.set(false);
  }

  protected next(): void {
    this.goTo(this.currentIndex() + 1);
  }

  protected previous(): void {
    this.goTo(this.currentIndex() - 1);
  }

  /** From the submit check: back to a question by its number. */
  protected goToNumber(number: number): void {
    this.goTo(number - 1);
  }

  protected isAnswered(questionId: string): boolean {
    return (this.answers()[questionId]?.length ?? 0) > 0;
  }

  /** A–D or 1–4 choose an option; the arrow keys move between questions. */
  protected onKeydown(event: KeyboardEvent): void {
    const question = this.currentQuestion();
    if (
      !this.isInProgress() ||
      this.isConfirmingSubmit() ||
      !question ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    ) {
      return;
    }
    if (event.key === CAREER_TEST_KEYS.NEXT) {
      this.next();
      return;
    }
    if (event.key === CAREER_TEST_KEYS.PREVIOUS) {
      this.previous();
      return;
    }
    const optionIndex: number | undefined = (
      CAREER_TEST_KEYS.OPTIONS as Record<string, number>
    )[event.key.toLowerCase()];
    if (optionIndex !== undefined && optionIndex < question.options.length) {
      this.choose(question, optionIndex);
    }
  }

  protected askSubmit(): void {
    this.isConfirmingSubmit.set(true);
  }

  protected cancelSubmit(): void {
    this.isConfirmingSubmit.set(false);
  }

  /** By hand only once every question is answered; when time runs out, whatever is there. */
  protected submit(isTimeUp = false): void {
    if (this.isSubmitting()) {
      return;
    }
    if (!isTimeUp && this.unansweredCount() > 0) {
      this.isConfirmingSubmit.set(true);
      return;
    }
    this.isSubmitting.set(true);
    this.testService
      .submit(this.testId(), { answers: this.answers() })
      .pipe(
        finalize(() => {
          this.isSubmitting.set(false);
          this.isConfirmingSubmit.set(false);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: test => {
          this.show(test);
          this.notificationService.success(
            test.isAutoSubmitted
              ? autoSubmitMessage(test.autoSubmitReason)
              : CAREER_TEST_MESSAGES.SUCCESS.SUBMITTED
          );
        },
        error: (error: unknown) => {
          this.logger.error('Could not submit the test', error);
          this.load();
        },
      });
  }

  protected isChosen(questionId: string, optionIndex: number): boolean {
    return this.answers()[questionId]?.includes(optionIndex) ?? false;
  }

  /** Links inside the portal: ask in a popup before leaving a running test. */
  canLeave(): boolean | Promise<boolean> {
    if (!this.isInProgress() || this.isSubmitting()) {
      return true;
    }
    return new Promise<boolean>(resolve =>
      this.confirmationDialogService.showConfirmationDialog(
        EButtonActionType.CANCEL,
        {
          dialogConfig: CAREER_TEST_LEAVE_DIALOG_CONFIG,
          onAccept: () => resolve(true),
          onReject: () => resolve(false),
        },
        null,
        false,
        false
      )
    );
  }

  /**
   * Closing or reloading the tab: the browser shows its own "Leave site?" prompt (it does not
   * allow custom text). Chrome and Edge need preventDefault; Safari and older versions need
   * returnValue set, so both are done.
   */
  protected onBeforeUnload(event: BeforeUnloadEvent): string | undefined {
    if (!this.isInProgress()) {
      return undefined;
    }
    event.preventDefault();
    event.returnValue = CAREER_TEST_MESSAGES.LEAVE_CONFIRM;
    return CAREER_TEST_MESSAGES.LEAVE_CONFIRM;
  }

  /** Switching tab or window cannot be stopped, so it is counted and shown to HR. */
  protected onVisibilityChange(): void {
    if (!document.hidden || !this.isInProgress()) {
      return;
    }
    this.awayCount.update(count => count + 1);
    this.testService
      .recordAway(this.testId())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ tabSwitchCount, isSubmitted }) => {
          this.awayCount.set(tabSwitchCount);
          if (isSubmitted) {
            // Past the warnings: the server submitted the test; show the result.
            this.notificationService.error(
              CAREER_TEST_MESSAGES.TAB_SWITCH_SUBMITTED
            );
            this.load();
          }
        },
        error: (error: unknown) =>
          this.logger.warn('Could not record leaving the test tab', error),
      });
  }

  private show(test: ICandidateTestViewDto): void {
    this.awayCount.set(test.tabSwitchCount);
    this.clockOffsetMs = new Date(test.serverNow).getTime() - Date.now();
    this.now.set(Date.now());
    this.test.set(test);
    this.answers.set({ ...test.answers });
    if (test.status === ECandidateTestStatus.IN_PROGRESS) {
      // Coming back to a started test: open the first question not yet answered.
      const firstOpen = test.questions.findIndex(
        question => !test.answers[question.id]?.length
      );
      this.currentIndex.set(Math.max(0, firstOpen));
    }
  }

  /** Time up: submit what is on screen (the server keeps only saved answers if late). */
  private tick(): void {
    this.now.set(Date.now());
    if (this.isInProgress() && this.remainingSeconds() <= 0) {
      this.submit(true);
    }
  }

  private onSaveFailed(error: unknown): void {
    this.logger.warn('Could not save test answers', error);
    if (
      error instanceof HttpErrorResponse &&
      error.status === CAREER_TEST_CLOSED_HTTP_STATUS
    ) {
      // Time ran out or the test closed: show what the server has.
      this.load();
      return;
    }
    this.hasSaveFailed.set(true);
    this.notificationService.error(CAREER_TEST_MESSAGES.ERROR.SAVE);
  }
}
