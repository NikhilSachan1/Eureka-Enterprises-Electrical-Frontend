import {
  ECandidateAutoSubmitReason,
  ECandidateTestStatus,
} from '@features/career-portal/types/candidate-test.enum';
import {
  EApplicationHistoryKind,
  EJobApplicationStepState,
} from '../types/job-application.enum';
import { ECandidateApplicationStatus } from '@features/career-portal/types/candidate-application.enum';
import { ECandidateDocumentType } from '@features/career-portal/types/candidate-profile.enum';
import { ICONS } from '@shared/constants';
import { EButtonActionType, EButtonSeverity } from '@shared/types';
import { IJobApplicationMoveAction } from '../types/job-application.interface';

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
    FILE: { title: 'Opening file', message: 'Getting a secure link…' },
  },
  ERROR: {
    LOAD: 'Could not load this application.',
    MOVE: 'Could not update the application.',
    FILE: 'Could not open this file.',
  },
  NOTE_HINT: {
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
  'Interview going on',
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

export const JOB_APPLICATION_STEP_NOTES = {
  DONE: 'Done',
  SKIPPED: 'Skipped',
  REJECTED: 'Rejected here',
  WITHDRAWN: 'Candidate withdrew',
} as const;
