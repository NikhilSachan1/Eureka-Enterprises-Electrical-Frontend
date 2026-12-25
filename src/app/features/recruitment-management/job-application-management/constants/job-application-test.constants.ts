import {
  ECandidateTestStatus,
  ECandidateAutoSubmitReason,
} from '@features/recruitment-shared/types/candidate-test.enum';
import { EJobApplicationAnswerFilter } from '../types/job-application.enum';
import { ICONS } from '@shared/constants';
import { EButtonActionType, EButtonSeverity } from '@shared/types';
import { IJobApplicationTestAction } from '../types/job-application-test.interface';

/** HR's names; they also pick the tag colour from STATUS_MAP. */
export const JOB_APPLICATION_TEST_STATUS_LABELS: Record<
  ECandidateTestStatus,
  string
> = {
  [ECandidateTestStatus.SENT]: 'Test Sent',
  [ECandidateTestStatus.IN_PROGRESS]: 'Test In Progress',
  [ECandidateTestStatus.SUBMITTED]: 'Test Submitted',
  [ECandidateTestStatus.PASSED]: 'Test Passed',
  [ECandidateTestStatus.FAILED]: 'Test Failed',
  [ECandidateTestStatus.CANCELLED]: 'Test Cancelled',
};

/** Has a score. */
export const JOB_APPLICATION_SCORED_TEST_STATUSES: ECandidateTestStatus[] = [
  ECandidateTestStatus.SUBMITTED,
  ECandidateTestStatus.PASSED,
  ECandidateTestStatus.FAILED,
];

/** Not finished: no new test can be sent. */
export const JOB_APPLICATION_OPEN_TEST_STATUSES: ECandidateTestStatus[] = [
  ECandidateTestStatus.SENT,
  ECandidateTestStatus.IN_PROGRESS,
  ECandidateTestStatus.SUBMITTED,
];

export const JOB_APPLICATION_CANCELLABLE_TEST_STATUSES: ECandidateTestStatus[] =
  [ECandidateTestStatus.SENT, ECandidateTestStatus.IN_PROGRESS];

export const JOB_APPLICATION_TEST_OPTION_LETTERS = ['A', 'B', 'C', 'D'];

/** Same limits as the backend. */
export const JOB_APPLICATION_TEST_LIMITS = {
  MAX_QUESTIONS: 200,
  MAX_MARKS_PER_QUESTION: 100,
  MAX_DURATION_MINUTES: 300,
} as const;

/** What the send-test form starts with. */
export const JOB_APPLICATION_TEST_DEFAULTS = {
  QUESTION_COUNT: 10,
  MARKS_PER_QUESTION: 1,
  PASS_MARKS: 4,
  DURATION_MINUTES: 15,
} as const;

export const JOB_APPLICATION_SEND_TEST_ACTION: IJobApplicationTestAction = {
  actionType: EButtonActionType.ADD,
  label: 'Send MCQ Test',
  icon: ICONS.ACTIONS.SEND,
  severity: EButtonSeverity.PRIMARY,
};

export const JOB_APPLICATION_TEST_ACTIONS = {
  PASS: {
    actionType: EButtonActionType.APPROVE,
    label: 'Pass',
    icon: ICONS.ACTIONS.CHECK_CIRCLE,
    severity: EButtonSeverity.SUCCESS,
  },
  FAIL: {
    actionType: EButtonActionType.REJECT,
    label: 'Fail',
    icon: ICONS.ACTIONS.TIMES,
    severity: EButtonSeverity.DANGER,
  },
  CANCEL: {
    actionType: EButtonActionType.CANCEL,
    label: 'Cancel Test',
    icon: ICONS.ACTIONS.BAN,
    severity: EButtonSeverity.DANGER,
  },
  CHANGE_RESULT: {
    actionType: EButtonActionType.EDIT,
    label: 'Change Result',
    icon: ICONS.ACTIONS.EDIT,
    severity: EButtonSeverity.WARNING,
  },
} as const satisfies Record<string, IJobApplicationTestAction>;

/** With both kinds in the bank, this share of a test is single-answer (same as the API). */
export const JOB_APPLICATION_TEST_SINGLE_SHARE = 0.75;

export const JOB_APPLICATION_TEST_MESSAGES = {
  LOADING: {
    SEND: {
      title: 'Sending test',
      message: 'Picking questions for the candidate…',
    },
    PASS: { title: 'Marking as passed', message: 'Saving the result…' },
    FAIL: { title: 'Marking as failed', message: 'Saving the result…' },
    CANCEL: { title: 'Cancelling test', message: 'Stopping the test…' },
    CHANGE: { title: 'Changing result', message: 'Saving the new result…' },
  },
  ERROR: {
    LOAD: 'Could not load the test.',
    BANK: 'Could not load the question bank.',
    SEND: 'Could not send the test.',
    ACTION: 'Could not update the test.',
  },
  NOTE_HINT: 'Optional. The candidate sees it with their test result.',
  REASON_HINT:
    'Required. Say why the result is wrong. The candidate sees the new result with this reason; the first result stays in the history.',
  CHANGE_TO: 'Change to',
  /** "Changed from Test Passed to Test Failed" */
  CHANGED: (from: string, to: string) => `Changed from ${from} to ${to}`,
  BANK_SIZE: (count: number) => `${count} in bank`,
  LEVEL_BANK_SIZE: (count: number) => `${count} at chosen levels`,
  LEVEL_OPTION: (label: string, count: number) =>
    `${label} (${count} question${count === 1 ? '' : 's'})`,
  LEVELS_HINT: 'Questions are picked only from these levels, mixed at random.',
  PICK_LEVEL: 'Choose at least one question level.',
  BANK_SPLIT: (single: number, multiple: number) =>
    `${single} single-answer · ${multiple} multiple-answer`,
  SECTION: {
    SUMMARY: 'Test summary',
  },
  SUMMARY: {
    TOTAL: 'Total marks',
    PASS: 'Pass at',
    TIME: 'Time limit',
    MIX: 'Question mix',
    PASS_PERCENT: (percent: number) => `${percent}% of total`,
    MINUTES: (minutes: number) => `${minutes} min`,
    MIX_VALUE: (single: number, multiple: number) =>
      multiple ? `${single} single · ${multiple} multiple` : `${single} single`,
    MIX_NOTE: 'About 75% single-answer when the bank has both kinds',
  },
  EMPTY_BANK: 'The question bank is empty. Add or import questions first.',
  NOT_ENOUGH_QUESTIONS: (needed: number, available: number) =>
    `Only ${available} active questions at the chosen levels; this test needs ${needed}. Choose more levels or fewer questions.`,
  PASS_MARKS_TOO_HIGH: (pass: number, total: number) =>
    `Pass marks (${pass}) cannot be more than the total marks (${total}).`,
  FILL_ALL: 'Fill in all the fields.',
  SEND_NOTES: [
    {
      icon: 'pi pi-sync',
      text: 'Questions are picked at random for this candidate.',
    },
    {
      icon: 'pi pi-clock',
      text: 'The test submits itself when time runs out.',
    },
    {
      icon: 'pi pi-user-edit',
      text: 'Pass marks are a guide; you still pass or fail the candidate.',
    },
  ],
  SHORTLIST_FIRST: 'Shortlist the application to send a test.',
  AUTO_SUBMITTED: 'Time ran out; saved answers were submitted.',
  AUTO_SUBMIT_SUFFIX: {
    [ECandidateAutoSubmitReason.TIME_UP]: ' (time ran out)',
    [ECandidateAutoSubmitReason.TAB_SWITCH]: ' (left the test tab too often)',
  },
  TAB_SWITCHES: (count: number) =>
    count === 1
      ? 'Left the test tab once during the test'
      : `Left the test tab ${count} times during the test`,
  NO_TEST: 'No test sent yet.',
  PASSED_NO_RESEND: 'The candidate passed the test, so no new test is needed.',
  VIEW_ANSWERS: 'View answers',
  ANSWERS_DRAWER: {
    HEADER: (candidateName: string) => `${candidateName} · Test answers`,
    SUBTITLE: 'Every question with the candidate’s answer and the correct one',
    EMPTY: 'No question in this group.',
  },
  REVIEW: {
    CORRECT_ANSWER: 'Correct answer',
    CANDIDATE_ANSWER: 'Candidate’s answer',
    NOT_ANSWERED: 'Not answered',
    MULTIPLE: 'Multiple answers',
    EXPLANATION: 'Why this is correct',
  },
  LIST_NO_TEST: 'No Test',
} as const;

/** Tabs in the answers drawer, in order. */
export const JOB_APPLICATION_ANSWER_FILTER_LABELS: Record<
  EJobApplicationAnswerFilter,
  string
> = {
  [EJobApplicationAnswerFilter.ALL]: 'All',
  [EJobApplicationAnswerFilter.WRONG]: 'Wrong',
  [EJobApplicationAnswerFilter.SKIPPED]: 'Not answered',
  [EJobApplicationAnswerFilter.CORRECT]: 'Correct',
};

/** The MCQ Test tab. */
export const JOB_APPLICATION_TEST_PANEL_TEXT = {
  TITLE: 'MCQ test',
  LATEST_FLAG: 'Latest',
  TEST: (n: number) => (n > 1 ? `Test ${n} (retest)` : 'Test 1'),
  EMPTY_HINT:
    'Send a timed MCQ test; the score and answers show here once the candidate submits it.',
} as const;

/** Opens the answer sheet of a test. */
export const JOB_APPLICATION_VIEW_ANSWERS_ACTION: IJobApplicationTestAction = {
  actionType: EButtonActionType.VIEW,
  label: 'View Answers',
  icon: ICONS.ACTIONS.EYE,
  severity: EButtonSeverity.INFO,
};
