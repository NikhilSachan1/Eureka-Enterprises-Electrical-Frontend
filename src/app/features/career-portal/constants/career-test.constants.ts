import {
  ECandidateTestStatus,
  ECareerTestReviewFilter,
} from '@features/recruitment-shared/types/candidate-test.enum';
import { ICareerTestStatusMeta } from '../types/candidate.interface';

export const CAREER_TEST_STATUS_META: Record<
  ECandidateTestStatus,
  ICareerTestStatusMeta
> = {
  [ECandidateTestStatus.SENT]: {
    label: 'Online test ready',
    icon: 'pi pi-list-check',
    tone: 'border-sky-200 bg-sky-50 text-sky-800',
    actionLabel: 'Start test',
  },
  [ECandidateTestStatus.IN_PROGRESS]: {
    label: 'Test in progress',
    icon: 'pi pi-stopwatch',
    tone: 'border-amber-200 bg-amber-50 text-amber-800',
    actionLabel: 'Continue test',
  },
  [ECandidateTestStatus.SUBMITTED]: {
    label: 'Test submitted',
    icon: 'pi pi-inbox',
    tone: 'border-indigo-200 bg-indigo-50 text-indigo-800',
    actionLabel: null,
  },
  [ECandidateTestStatus.PASSED]: {
    label: 'Test cleared',
    icon: 'pi pi-check-circle',
    tone: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    actionLabel: null,
  },
  [ECandidateTestStatus.FAILED]: {
    label: 'Test not cleared',
    icon: 'pi pi-times-circle',
    tone: 'border-border bg-surface-50 text-content-secondary',
    actionLabel: null,
  },
  [ECandidateTestStatus.CANCELLED]: {
    label: 'Test cancelled',
    icon: 'pi pi-ban',
    tone: 'border-border bg-surface-50 text-content-secondary',
    actionLabel: null,
  },
};

export const CAREER_TEST_OPTION_LETTERS = ['A', 'B', 'C', 'D'];

/** Wait this long after the last answer before saving. */
export const CAREER_TEST_AUTOSAVE_DELAY_MS = 800;

/** The timer turns red in the last this-many seconds. */
export const CAREER_TEST_WARNING_SECONDS = 60;

export const CAREER_TEST_MS_PER_SECOND = 1000;

/** A save the server refuses with this means the test is closed. */
export const CAREER_TEST_CLOSED_HTTP_STATUS = 400;

/** Keyboard shortcuts while the test runs. */
export const CAREER_TEST_KEYS = {
  NEXT: 'ArrowRight',
  PREVIOUS: 'ArrowLeft',
  /** Key → option index. */
  OPTIONS: { a: 0, b: 1, c: 2, d: 3, 1: 0, 2: 1, 3: 2, 4: 3 },
} as const satisfies {
  NEXT: string;
  PREVIOUS: string;
  OPTIONS: Record<string, number>;
};

export const CAREER_TEST_MESSAGES = {
  /** "Test 1", "Test 2 (retest)" */
  TITLE: (n: number) => (n > 1 ? `Test ${n} (retest)` : 'Test 1'),
  CARD: {
    READY: (questions: number, minutes: number) =>
      `${questions} questions · ${minutes} minutes. The timer starts when you begin.`,
    IN_PROGRESS:
      'Your answers are saved as you go. Finish before the time runs out.',
    SCORE: (score: number, total: number) => `You scored ${score} / ${total}.`,
    SUBMITTED_NEXT: 'HR will review it and get back to you.',
    CANCELLED: 'HR cancelled this test.',
  },
  RULES: [
    'The timer starts when you press Start and cannot be paused.',
    'Most questions have one right answer; some say "Select all that apply" and need every right option. No negative marks.',
    'Your answers are saved as you go, so a dropped connection loses nothing.',
    'When the time runs out, the answers you saved are submitted for you.',
  ],
  ERROR: {
    LOAD: 'We could not load this test.',
    START: 'We could not start the test. Try again.',
    SAVE: 'Could not save your last answer. We will try again.',
    SUBMIT: 'We could not submit the test. Try again.',
  },
  SUCCESS: {
    SUBMITTED: 'Test submitted.',
  },
  TIME_UP: 'Time is up. Your saved answers were submitted.',
  QUESTION_OF: (number: number, total: number) =>
    `Question ${number} of ${total}`,
  SHORTCUTS: 'Keys A–D choose an option; ← → move between questions.',
  SELECT_ALL: 'Select all that apply',
  SELECT_ONE: 'Choose one answer',
  UNANSWERED: (count: number) =>
    count === 1
      ? '1 question is not answered.'
      : `${count} questions are not answered.`,
  ASSESSMENT: 'Online assessment',
  ROLE: 'Role',
  FACTS: (questions: number, minutes: number, marks: number) =>
    `${questions} questions · ${minutes} min · ${marks} marks`,
  TAB_RULE: (limit: number) =>
    `Stay on this tab. Leaving it is recorded and shown to HR; leaving it ${limit} times submits your test.`,
  AWAY_WARNING: (count: number, limit: number) =>
    count >= limit - 1
      ? `Last warning (${count} of ${limit}): leave this tab once more and your test is submitted with the answers saved so far.`
      : `Warning ${count} of ${limit}: you left the test tab. HR can see this. Leaving it ${limit} times submits your test.`,
  TAB_SWITCH_SUBMITTED:
    'You left the test tab too many times, so your saved answers were submitted.',
  /** How the test ended, on the result page and the application card. */
  AUTO_SUBMIT: {
    TITLE: 'Your test was submitted automatically',
    TIME_UP:
      'The time ran out before you pressed Submit, so the answers you had saved were submitted for you.',
    TAB_SWITCH: (count: number, limit: number) =>
      `You left the test page ${count} ${count === 1 ? 'time' : 'times'} (the limit is ${limit}), so the test was submitted for you with the answers saved till then.`,
    AT: (when: string) => `Submitted on ${when}`,
    NOTE: 'HR can see how the test was submitted. Questions you did not answer count as wrong.',
  },
  /** Left the tab, but the test was not submitted for it. */
  AWAY_NOTE: (count: number) =>
    `You left the test page ${count} ${count === 1 ? 'time' : 'times'} during the test. HR can see this.`,
  LEAVE_CONFIRM:
    'Your test is still running and the timer will not stop. Leave this page?',
  ANSWER_SHEET: {
    TITLE: 'Your answers',
    SUBTITLE: 'See which ones you got right. Correct options are in green.',
    YOUR_ANSWER: 'Your answer',
    CORRECT: 'Correct',
    WRONG: 'Wrong: the right option is in green',
    NOT_ANSWERED: 'Not answered',
    MULTIPLE: 'Select all that apply',
    EXPLANATION: 'Why this is correct',
    EMPTY: 'No question in this group.',
  },
  READY_TO_SUBMIT:
    'All questions are answered. You cannot change them after this.',
  REVIEW: {
    OPEN: 'Review & submit',
    TITLE_LEFT: 'A few questions are left',
    TITLE_READY: 'Ready to submit?',
    ANSWERED: 'answered',
    NOT_ANSWERED: 'not answered',
    TIME_LEFT: 'left',
    GO_TO: 'Tap a number to open that question',
    BACK: 'Back to questions',
    SUBMIT: 'Submit test',
    LOCKED: (left: number) =>
      `Submit unlocks once every question is answered: ${left} left.`,
  },
} as const;

export const CAREER_TEST_REVIEW_FILTER_LABELS: Record<
  ECareerTestReviewFilter,
  string
> = {
  [ECareerTestReviewFilter.ALL]: 'All',
  [ECareerTestReviewFilter.CORRECT]: 'Correct',
  [ECareerTestReviewFilter.WRONG]: 'Wrong',
  [ECareerTestReviewFilter.SKIPPED]: 'Not answered',
};
