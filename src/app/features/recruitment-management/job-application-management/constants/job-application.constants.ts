import {
  ECandidateAutoSubmitReason,
  ECandidateTestStatus,
} from '@features/career-portal/types/candidate-test.enum';
import {
  EApplicationHistoryKind,
  EJobApplicationStepState,
} from '../types/job-application.enum';
import { ECandidateApplicationStatus } from '@features/career-portal/types/candidate-application.enum';
import { EInterviewStatus } from '@features/career-portal/types/candidate-interview.enum';
import { ECandidateDocumentType } from '@features/career-portal/types/candidate-profile.enum';
import { ICONS } from '@shared/constants';
import { EButtonActionType, EButtonSeverity } from '@shared/types';
import {
  IJobApplicationButtonAction,
  IJobApplicationMoveAction,
} from '../types/job-application.interface';

/** HR's names for each status (the candidate sees friendlier ones). */
export const JOB_APPLICATION_STATUS_LABELS: Record<
  ECandidateApplicationStatus,
  string
> = {
  [ECandidateApplicationStatus.APPLIED]: 'Applied',
  [ECandidateApplicationStatus.IN_REVIEW]: 'In Review',
  [ECandidateApplicationStatus.SHORTLISTED]: 'Shortlisted',
  [ECandidateApplicationStatus.INTERVIEW]: 'Interview',
  [ECandidateApplicationStatus.OFFERED]: 'Offered',
  [ECandidateApplicationStatus.HIRED]: 'Hired',
  [ECandidateApplicationStatus.REJECTED]: 'Rejected',
  [ECandidateApplicationStatus.WITHDRAWN]: 'Withdrawn',
};

/** For the status filter. */
export const JOB_APPLICATION_STATUS_OPTIONS = Object.values(
  ECandidateApplicationStatus
).map(status => ({
  label: JOB_APPLICATION_STATUS_LABELS[status],
  value: status,
}));

/** Same moves as the API allows HR: review comes before shortlist; interview and offer steps come later. */
export const JOB_APPLICATION_HR_TRANSITIONS: Partial<
  Record<ECandidateApplicationStatus, ECandidateApplicationStatus[]>
> = {
  [ECandidateApplicationStatus.APPLIED]: [
    ECandidateApplicationStatus.IN_REVIEW,
    ECandidateApplicationStatus.REJECTED,
  ],
  [ECandidateApplicationStatus.IN_REVIEW]: [
    ECandidateApplicationStatus.SHORTLISTED,
    ECandidateApplicationStatus.REJECTED,
  ],
  [ECandidateApplicationStatus.SHORTLISTED]: [
    ECandidateApplicationStatus.REJECTED,
  ],
  [ECandidateApplicationStatus.INTERVIEW]: [
    ECandidateApplicationStatus.REJECTED,
  ],
};

/** The buttons, in the order the detail page shows them. */
export const JOB_APPLICATION_MOVE_ACTIONS: IJobApplicationMoveAction[] = [
  {
    status: ECandidateApplicationStatus.IN_REVIEW,
    actionType: EButtonActionType.CHANGE_STATUS,
    label: 'Mark In Review',
    icon: ICONS.COMMON.VIEW,
    severity: EButtonSeverity.WARNING,
    needsNote: false,
  },
  {
    status: ECandidateApplicationStatus.SHORTLISTED,
    actionType: EButtonActionType.APPROVE,
    label: 'Shortlist',
    icon: ICONS.ACTIONS.CHECK_CIRCLE,
    severity: EButtonSeverity.SUCCESS,
    needsNote: false,
  },
  {
    status: ECandidateApplicationStatus.REJECTED,
    actionType: EButtonActionType.REJECT,
    label: 'Reject',
    icon: ICONS.ACTIONS.BAN,
    severity: EButtonSeverity.DANGER,
    needsNote: true,
  },
];

/** Undo a rejection made by mistake. */
export const JOB_APPLICATION_REOPEN_ACTION: IJobApplicationButtonAction = {
  actionType: EButtonActionType.UNLOCK,
  label: 'Reopen',
  icon: ICONS.COMMON.UNDO,
  severity: EButtonSeverity.WARNING,
};

/** A reopened application goes back to where it was rejected; anything else lands in review. Same as the API. */
export const JOB_APPLICATION_REOPENABLE_TARGETS: ECandidateApplicationStatus[] =
  [
    ECandidateApplicationStatus.APPLIED,
    ECandidateApplicationStatus.IN_REVIEW,
    ECandidateApplicationStatus.SHORTLISTED,
    ECandidateApplicationStatus.INTERVIEW,
  ];

export const JOB_APPLICATION_DOCUMENT_LABELS: Record<
  ECandidateDocumentType,
  string
> = {
  [ECandidateDocumentType.PROFILE_PICTURE]: 'Profile photo',
  [ECandidateDocumentType.RESUME]: 'Resume',
  [ECandidateDocumentType.SALARY_SLIP]: 'Salary slip',
  [ECandidateDocumentType.BANK_STATEMENT]: 'Bank statement',
  [ECandidateDocumentType.DEGREE_CERTIFICATE]: 'Degree certificate',
  [ECandidateDocumentType.AADHAR]: 'Aadhaar card',
  [ECandidateDocumentType.PAN]: 'PAN card',
  [ECandidateDocumentType.PASSPORT]: 'Passport',
  [ECandidateDocumentType.DRIVING_LICENSE]: 'Driving licence',
  [ECandidateDocumentType.ESIC]: 'ESIC card',
  [ECandidateDocumentType.UAN]: 'UAN card',
};

export const JOB_APPLICATION_FILES_TEXT = {
  VIEW_ALL: 'View all',
  PHOTO: 'Profile photo',
  OPEN_PHOTO: 'Open photo',
} as const;

export const JOB_APPLICATION_MESSAGES = {
  LOADING: {
    MOVE: (label: string) => ({
      title: label,
      message: 'Updating the application…',
    }),
    REOPEN: { title: 'Reopening', message: 'Reopening the application…' },
    FILE: { title: 'Opening file', message: 'Getting a secure link…' },
  },
  ERROR: {
    LOAD: 'Could not load this application.',
    MOVE: 'Could not update the application.',
    REOPEN: 'Could not reopen the application.',
    FILE: 'Could not open this file.',
  },
  NOTE_HINT: {
    REOPEN:
      'Required. Say why the rejection was a mistake. The candidate sees it, and it stays in the history. Tests and interviews cancelled by the rejection stay cancelled; send new ones.',
    REQUIRED:
      'The candidate sees this on My applications, and it stays in the history.',
    OPTIONAL:
      'Optional. The candidate sees it on My applications, and it stays in the history.',
  },
} as const;

/** Same limit as the API. */
export const JOB_APPLICATION_NOTE_MAX_LENGTH = 1000;

/** Route data key for the job filter's options. */
export const JOB_APPLICATION_JOB_OPTIONS_KEY = 'jobOptions';

/** Placeholder counts for the detail page while it loads. */
/** History rows for MCQ test steps. */
export const JOB_APPLICATION_HISTORY_TEXT = {
  BY_CANDIDATE: 'by the candidate',
  BY_SYSTEM: 'automatically',
  BY: (name: string) => `by ${name}`,
  TITLE: {
    [EApplicationHistoryKind.TEST_SENT]: (n: number) =>
      n > 1 ? `Retest sent (Test ${n})` : 'MCQ test sent',
    [EApplicationHistoryKind.TEST_STARTED]: (n: number) => `Test ${n} started`,
    [EApplicationHistoryKind.TEST_SUBMITTED]: (n: number) =>
      `Test ${n} submitted`,
    [EApplicationHistoryKind.TEST_PASSED]: (n: number) => `Test ${n} passed`,
    [EApplicationHistoryKind.TEST_FAILED]: (n: number) => `Test ${n} failed`,
    [EApplicationHistoryKind.TEST_CANCELLED]: (n: number) =>
      `Test ${n} cancelled`,
    [EApplicationHistoryKind.TEST_RESULT_CHANGED]: (n: number) =>
      `Test ${n} result changed`,
  },
  SETUP: (questions: number, minutes: number, pass: number, total: number) =>
    `${questions} questions · ${minutes} min · pass ${pass} / ${total}`,
  SCORE: (score: number, total: number) => `Score ${score} / ${total}`,
  PASS_MARK: (pass: number) => `pass mark ${pass}`,
  AUTO: {
    [ECandidateAutoSubmitReason.TIME_UP]:
      'submitted automatically: time ran out',
    [ECandidateAutoSubmitReason.TAB_SWITCH]:
      'submitted automatically: left the test tab too often',
  },
  TAB_SWITCHES: (count: number) =>
    count === 1 ? 'left the tab once' : `left the tab ${count} times`,
  /** Interview steps: (round number, round name). */
  INTERVIEW_TITLE: {
    [EApplicationHistoryKind.INTERVIEW_SCHEDULED]: (n: number, type: string) =>
      `Interview round ${n} (${type}) scheduled`,
    [EApplicationHistoryKind.INTERVIEW_RESCHEDULED]: (
      n: number,
      type: string
    ) => `Interview round ${n} (${type}) rescheduled`,
    [EApplicationHistoryKind.INTERVIEW_CANCELLED]: (n: number, type: string) =>
      `Interview round ${n} (${type}) cancelled`,
    [EApplicationHistoryKind.INTERVIEW_COMPLETED]: (n: number, type: string) =>
      `Interview round ${n} (${type}) held, feedback added`,
    [EApplicationHistoryKind.INTERVIEW_ON_HOLD]: (n: number, type: string) =>
      `Interview round ${n} (${type}) on hold`,
    [EApplicationHistoryKind.INTERVIEW_PASSED]: (n: number, type: string) =>
      `Interview round ${n} (${type}) passed`,
    [EApplicationHistoryKind.INTERVIEW_FAILED]: (n: number, type: string) =>
      `Interview round ${n} (${type}) failed`,
    [EApplicationHistoryKind.INTERVIEW_RESULT_CHANGED]: (
      n: number,
      type: string
    ) => `Interview round ${n} (${type}) result changed`,
  },
  INTERVIEW_SETUP: (when: string, minutes: number, mode: string, who: string) =>
    `${when} · ${minutes} min · ${mode} · with ${who}`,
  INTERVIEW_MOVED: (from: string, to: string) => `From ${from} to ${to}`,
  INTERVIEW_RATING: (rating: number) => `Rating ${rating} / 5 (internal)`,
  /** Offer steps: (version). */
  OFFER_TITLE: {
    [EApplicationHistoryKind.OFFER_SENT]: () => 'Offer sent',
    [EApplicationHistoryKind.OFFER_REVISED]: (version: number) =>
      `Revised offer sent (version ${version})`,
    [EApplicationHistoryKind.OFFER_COUNTERED]: () =>
      'Candidate asked for changes to the offer',
    [EApplicationHistoryKind.OFFER_KEPT]: () => 'Offer kept as it is',
    [EApplicationHistoryKind.OFFER_ACCEPTED]: () => 'Offer accepted',
    [EApplicationHistoryKind.OFFER_DECLINED]: () => 'Offer declined',
    [EApplicationHistoryKind.OFFER_WITHDRAWN]: () => 'Offer withdrawn',
    [EApplicationHistoryKind.OFFER_AMENDED]: () => 'Offer terms changed',
  },
  /** Joining letter steps. */
  JOINING_TITLE: {
    [EApplicationHistoryKind.JOINING_LETTER_SENT]: 'Joining letter sent',
    [EApplicationHistoryKind.JOINING_LETTER_ACCEPTED]:
      'Joining letter accepted',
    [EApplicationHistoryKind.JOINING_LETTER_REISSUED]:
      'Joining letter re-issued after the offer changed',
    [EApplicationHistoryKind.JOINED]: 'Joined: employee created',
    [EApplicationHistoryKind.JOINING_CANCELLED]: 'Joining letter cancelled',
  },
  JOINING_REF: (ref: string) => `Ref ${ref}`,
  JOINING_EMPLOYEE: (code: string) => `Employee code ${code}`,
  /** "₹30,000 / month gross · ₹4,02,000 a year CTC · joining 5 Jan 2027" */
  OFFER_TERMS: (gross: string, ctc: string, joining: string) =>
    `${gross} / month gross · ${ctc} a year CTC · joining ${joining}`,
  OFFER_COUNTER: (expected: string, joining: string | null) =>
    `Expects ${expected} / month${joining ? ` · joining ${joining}` : ''}`,
  /** Raw test or interview result statuses, as shown in a correction. */
  RESULT_NAMES: {
    PASSED: 'Passed',
    FAILED: 'Failed',
    ON_HOLD: 'On Hold',
  } as Partial<Record<string, string>>,
  /** "Passed → Failed" */
  RESULT_CHANGE: (from: string, to: string) => `${from} → ${to}`,
} as const;

/** Timeline dot per kind of history row. */
export const JOB_APPLICATION_HISTORY_DOT: Record<
  EApplicationHistoryKind,
  string
> = {
  [EApplicationHistoryKind.STATUS]: 'border-primary-500 bg-bg-paper',
  [EApplicationHistoryKind.TEST_SENT]: 'border-sky-500 bg-sky-50',
  [EApplicationHistoryKind.TEST_STARTED]: 'border-sky-500 bg-sky-50',
  [EApplicationHistoryKind.TEST_SUBMITTED]: 'border-sky-500 bg-sky-500',
  [EApplicationHistoryKind.TEST_PASSED]: 'border-green-600 bg-green-600',
  [EApplicationHistoryKind.TEST_FAILED]: 'border-red-500 bg-red-500',
  [EApplicationHistoryKind.TEST_CANCELLED]: 'border-surface-300 bg-surface-200',
  [EApplicationHistoryKind.INTERVIEW_SCHEDULED]:
    'border-violet-500 bg-violet-50',
  [EApplicationHistoryKind.INTERVIEW_RESCHEDULED]:
    'border-violet-500 bg-violet-50',
  [EApplicationHistoryKind.INTERVIEW_COMPLETED]:
    'border-violet-500 bg-violet-500',
  [EApplicationHistoryKind.INTERVIEW_ON_HOLD]: 'border-amber-500 bg-amber-400',
  [EApplicationHistoryKind.INTERVIEW_PASSED]: 'border-green-600 bg-green-600',
  [EApplicationHistoryKind.INTERVIEW_FAILED]: 'border-red-500 bg-red-500',
  [EApplicationHistoryKind.INTERVIEW_CANCELLED]:
    'border-surface-300 bg-surface-200',
  [EApplicationHistoryKind.TEST_RESULT_CHANGED]: 'border-amber-500 bg-amber-50',
  [EApplicationHistoryKind.INTERVIEW_RESULT_CHANGED]:
    'border-amber-500 bg-amber-50',
  [EApplicationHistoryKind.OFFER_SENT]: 'border-teal-600 bg-teal-50',
  [EApplicationHistoryKind.OFFER_REVISED]: 'border-teal-600 bg-teal-50',
  [EApplicationHistoryKind.OFFER_COUNTERED]: 'border-amber-500 bg-amber-400',
  [EApplicationHistoryKind.OFFER_KEPT]: 'border-teal-600 bg-teal-50',
  [EApplicationHistoryKind.OFFER_ACCEPTED]: 'border-green-600 bg-green-600',
  [EApplicationHistoryKind.OFFER_DECLINED]: 'border-red-500 bg-red-500',
  [EApplicationHistoryKind.OFFER_WITHDRAWN]:
    'border-surface-300 bg-surface-200',
  [EApplicationHistoryKind.OFFER_AMENDED]: 'border-amber-500 bg-amber-50',
  [EApplicationHistoryKind.TEST_SKIPPED]: 'border-violet-500 bg-bg-paper',
  [EApplicationHistoryKind.INTERVIEW_SKIPPED]: 'border-violet-500 bg-bg-paper',
  [EApplicationHistoryKind.JOINING_LETTER_SENT]:
    'border-indigo-500 bg-indigo-50',
  [EApplicationHistoryKind.JOINING_LETTER_ACCEPTED]:
    'border-green-600 bg-green-50',
  [EApplicationHistoryKind.JOINING_LETTER_REISSUED]:
    'border-amber-500 bg-amber-50',
  [EApplicationHistoryKind.JOINED]: 'border-green-600 bg-green-600',
  [EApplicationHistoryKind.JOINING_CANCELLED]:
    'border-surface-300 bg-surface-200',
};

export const JOB_APPLICATION_DETAIL_SKELETON = {
  TILES: [1, 2, 3, 4],
  CARDS: [1, 2],
} as const;

/** The pipeline column in the applications list, in order. */
export const JOB_APPLICATION_PIPELINE_STEPS = [
  'Applied',
  'Review',
  'Shortlist',
  'Test',
  'Interview',
  'Offer',
  'Hired',
] as const;

/** Index of each step in JOB_APPLICATION_PIPELINE_STEPS. */
export const JOB_APPLICATION_PIPELINE_INDEX = {
  APPLIED: 0,
  REVIEW: 1,
  SHORTLIST: 2,
  TEST: 3,
  INTERVIEW: 4,
  OFFER: 5,
  HIRED: 6,
} as const;

/** The banner on a rejected or withdrawn application. */
export const JOB_APPLICATION_CLOSURE_TEXT = {
  REJECTED: 'Application rejected',
  WITHDRAWN: 'Candidate withdrew the application',
  NO_REASON: 'No reason was written.',
  REOPEN_HINT: 'Rejected by mistake? Reopen it to move it back to',
  REASON: 'Reason',
} as const;

/** Class modifier for each step state (styles live in the list component). */
export const JOB_APPLICATION_STEP_CLASS: Record<
  EJobApplicationStepState,
  string
> = {
  [EJobApplicationStepState.DONE]: 'ja-flow__step--done',
  [EJobApplicationStepState.CURRENT]: 'ja-flow__step--current',
  [EJobApplicationStepState.WAITING]: 'ja-flow__step--waiting',
  [EJobApplicationStepState.FAILED]: 'ja-flow__step--failed',
  [EJobApplicationStepState.STOPPED]: 'ja-flow__step--stopped',
  [EJobApplicationStepState.UPCOMING]: 'ja-flow__step--upcoming',
};

/** What the step the application is on means right now, by step index. */
export const JOB_APPLICATION_STEP_NOW_NOTES = [
  'Not reviewed yet',
  'HR is reviewing',
  'Test not sent yet',
  'Test sent',
  'No round scheduled yet',
  'Offer made',
  'Joined',
] as const;

/** The test step, by the latest test status. */
export const JOB_APPLICATION_STEP_TEST_NOTES: Record<
  ECandidateTestStatus,
  string
> = {
  [ECandidateTestStatus.SENT]: 'Sent, not started',
  [ECandidateTestStatus.IN_PROGRESS]: 'Candidate is taking it',
  [ECandidateTestStatus.SUBMITTED]: 'Submitted, HR to decide',
  [ECandidateTestStatus.PASSED]: 'Passed',
  [ECandidateTestStatus.FAILED]: 'Failed',
  [ECandidateTestStatus.CANCELLED]: 'Cancelled',
};

/** The interview step, by the latest round's status: (round, date). */
export const JOB_APPLICATION_STEP_INTERVIEW_NOTES: Record<
  Exclude<EInterviewStatus, EInterviewStatus.CANCELLED>,
  (round: number, date: string) => string
> = {
  [EInterviewStatus.SCHEDULED]: (round, date) => `Round ${round} on ${date}`,
  [EInterviewStatus.COMPLETED]: round => `Round ${round} held, result pending`,
  [EInterviewStatus.ON_HOLD]: round => `Round ${round} on hold`,
  [EInterviewStatus.PASSED]: round => `Round ${round} passed`,
  [EInterviewStatus.FAILED]: round => `Round ${round} failed`,
};

export const JOB_APPLICATION_STEP_NOTES = {
  DONE: 'Done',
  SKIPPED: 'Skipped',
  REJECTED: 'Rejected here',
  WITHDRAWN: 'Candidate withdrew',
} as const;
