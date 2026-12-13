import {
  INTERVIEW_MODE_META,
  INTERVIEW_ROUND_LABELS,
} from '@features/career-portal/constants/career-interview.constants';
import {
  EInterviewMode,
  EInterviewResult,
  EInterviewRoundType,
  EInterviewStatus,
} from '@features/career-portal/types/candidate-interview.enum';
import { ECandidateApplicationStatus } from '@features/career-portal/types/candidate-application.enum';
import { ICONS } from '@shared/constants';
import {
  EButtonActionType,
  EButtonSeverity,
  IOptionDropdown,
} from '@shared/types';
import { EJobApplicationInterviewAction } from '../types/job-application.enum';
import { IJobApplicationInterviewActionButton } from '../types/job-application-interview.interface';

/** HR's names; they also pick the tag colour from STATUS_MAP. */
export const JOB_APPLICATION_INTERVIEW_STATUS_LABELS: Record<
  EInterviewStatus,
  string
> = {
  [EInterviewStatus.SCHEDULED]: 'Interview Scheduled',
  [EInterviewStatus.COMPLETED]: 'Result Pending',
  [EInterviewStatus.ON_HOLD]: 'Interview On Hold',
  [EInterviewStatus.PASSED]: 'Interview Passed',
  [EInterviewStatus.FAILED]: 'Interview Failed',
  [EInterviewStatus.CANCELLED]: 'Interview Cancelled',
};

/** Same limits as the API. */
export const JOB_APPLICATION_INTERVIEW_LIMITS = {
  MIN_DURATION_MINUTES: 10,
  MAX_DURATION_MINUTES: 480,
  NAME_MAX_LENGTH: 150,
  LOCATION_MAX_LENGTH: 500,
  LINK_MAX_LENGTH: 500,
  NOTE_MAX_LENGTH: 1000,
  FEEDBACK_MAX_LENGTH: 3000,
  MAX_RATING: 5,
  /** A start this far in the past still counts (the API allows the same). */
  PAST_GRACE_MS: 5 * 60_000,
} as const;

/** What the schedule form starts with. */
export const JOB_APPLICATION_INTERVIEW_DEFAULTS = {
  ROUND_TYPE: EInterviewRoundType.TECHNICAL,
  DURATION_MINUTES: 45,
  MODE: EInterviewMode.IN_PERSON,
} as const;

export const JOB_APPLICATION_INTERVIEW_ROUND_OPTIONS: IOptionDropdown[] =
  Object.values(EInterviewRoundType).map(value => ({
    label: INTERVIEW_ROUND_LABELS[value],
    value,
  }));

export const JOB_APPLICATION_INTERVIEW_MODE_OPTIONS: IOptionDropdown[] =
  Object.values(EInterviewMode).map(value => ({
    label: INTERVIEW_MODE_META[value].label,
    value,
  }));

export const JOB_APPLICATION_INTERVIEW_RATING_OPTIONS: IOptionDropdown[] = [
  { label: '5 · Excellent', value: '5' },
  { label: '4 · Good', value: '4' },
  { label: '3 · Average', value: '3' },
  { label: '2 · Below average', value: '2' },
  { label: '1 · Poor', value: '1' },
];

export const JOB_APPLICATION_INTERVIEW_ACTION_BUTTONS: Record<
  EJobApplicationInterviewAction,
  IJobApplicationInterviewActionButton
> = {
  [EJobApplicationInterviewAction.SCHEDULE]: {
    action: EJobApplicationInterviewAction.SCHEDULE,
    label: 'Schedule Interview',
    icon: ICONS.COMMON.CALENDAR_PLUS,
    severity: EButtonSeverity.PRIMARY,
  },
  [EJobApplicationInterviewAction.RESCHEDULE]: {
    action: EJobApplicationInterviewAction.RESCHEDULE,
    label: 'Reschedule',
    icon: ICONS.COMMON.CALENDAR_CLOCK,
    severity: EButtonSeverity.SECONDARY,
  },
  [EJobApplicationInterviewAction.CANCEL]: {
    action: EJobApplicationInterviewAction.CANCEL,
    label: 'Cancel',
    icon: ICONS.ACTIONS.BAN,
    severity: EButtonSeverity.SECONDARY,
  },
  [EJobApplicationInterviewAction.FEEDBACK]: {
    action: EJobApplicationInterviewAction.FEEDBACK,
    label: 'Add Feedback',
    icon: ICONS.ACTIONS.EDIT,
    severity: EButtonSeverity.PRIMARY,
  },
  [EJobApplicationInterviewAction.PASS]: {
    action: EJobApplicationInterviewAction.PASS,
    label: 'Pass',
    icon: ICONS.ACTIONS.CHECK_CIRCLE,
    severity: EButtonSeverity.SUCCESS,
  },
  [EJobApplicationInterviewAction.FAIL]: {
    action: EJobApplicationInterviewAction.FAIL,
    label: 'Fail',
    icon: ICONS.ACTIONS.TIMES,
    severity: EButtonSeverity.DANGER,
  },
  [EJobApplicationInterviewAction.HOLD]: {
    action: EJobApplicationInterviewAction.HOLD,
    label: 'On Hold',
    icon: ICONS.COMMON.CLOCK,
    severity: EButtonSeverity.WARNING,
  },
  [EJobApplicationInterviewAction.CHANGE_RESULT]: {
    action: EJobApplicationInterviewAction.CHANGE_RESULT,
    label: 'Change Result',
    icon: ICONS.ACTIONS.EDIT,
    severity: EButtonSeverity.SECONDARY,
  },
};

/** The buttons a round shows, by status, in order. */
export const JOB_APPLICATION_INTERVIEW_ACTIONS_BY_STATUS: Record<
  EInterviewStatus,
  EJobApplicationInterviewAction[]
> = {
  [EInterviewStatus.SCHEDULED]: [
    EJobApplicationInterviewAction.FEEDBACK,
    EJobApplicationInterviewAction.RESCHEDULE,
    EJobApplicationInterviewAction.CANCEL,
  ],
  [EInterviewStatus.COMPLETED]: [
    EJobApplicationInterviewAction.PASS,
    EJobApplicationInterviewAction.FAIL,
    EJobApplicationInterviewAction.HOLD,
    EJobApplicationInterviewAction.FEEDBACK,
    EJobApplicationInterviewAction.CANCEL,
  ],
  [EInterviewStatus.ON_HOLD]: [
    EJobApplicationInterviewAction.PASS,
    EJobApplicationInterviewAction.FAIL,
    EJobApplicationInterviewAction.FEEDBACK,
  ],
  [EInterviewStatus.PASSED]: [EJobApplicationInterviewAction.FEEDBACK],
  [EInterviewStatus.FAILED]: [EJobApplicationInterviewAction.FEEDBACK],
  [EInterviewStatus.CANCELLED]: [],
};

/** Not settled: the next round waits for these. */
export const JOB_APPLICATION_OPEN_INTERVIEW_STATUSES: EInterviewStatus[] = [
  EInterviewStatus.SCHEDULED,
  EInterviewStatus.COMPLETED,
  EInterviewStatus.ON_HOLD,
];

/** Application statuses that can get a new round (the first one moves SHORTLISTED to INTERVIEW). */
export const JOB_APPLICATION_INTERVIEW_SCHEDULABLE_STATUSES: ECandidateApplicationStatus[] =
  [
    ECandidateApplicationStatus.SHORTLISTED,
    ECandidateApplicationStatus.INTERVIEW,
  ];

/** The result each action gives. */
export const JOB_APPLICATION_INTERVIEW_ACTION_RESULT: Partial<
  Record<EJobApplicationInterviewAction, EInterviewResult>
> = {
  [EJobApplicationInterviewAction.PASS]: EInterviewResult.PASSED,
  [EJobApplicationInterviewAction.FAIL]: EInterviewResult.FAILED,
  [EJobApplicationInterviewAction.HOLD]: EInterviewResult.ON_HOLD,
};

/** Dialog colour and icon per action (the shared dialog reads them from the button type). */
export const JOB_APPLICATION_INTERVIEW_DIALOG_TYPE: Record<
  EJobApplicationInterviewAction,
  EButtonActionType
> = {
  [EJobApplicationInterviewAction.SCHEDULE]: EButtonActionType.ADD,
  [EJobApplicationInterviewAction.RESCHEDULE]: EButtonActionType.EDIT,
  [EJobApplicationInterviewAction.CANCEL]: EButtonActionType.CANCEL,
  [EJobApplicationInterviewAction.FEEDBACK]: EButtonActionType.SUBMIT,
  [EJobApplicationInterviewAction.PASS]: EButtonActionType.APPROVE,
  [EJobApplicationInterviewAction.FAIL]: EButtonActionType.REJECT,
  [EJobApplicationInterviewAction.HOLD]: EButtonActionType.CHANGE_STATUS,
  [EJobApplicationInterviewAction.CHANGE_RESULT]:
    EButtonActionType.CHANGE_STATUS,
};

/** Results a round can be changed to, by its current status. */
export const JOB_APPLICATION_INTERVIEW_CHANGE_OPTIONS: Partial<
  Record<EInterviewStatus, IOptionDropdown[]>
> = {
  [EInterviewStatus.PASSED]: [
    { label: 'Failed', value: EInterviewResult.FAILED },
    { label: 'On Hold', value: EInterviewResult.ON_HOLD },
  ],
  [EInterviewStatus.FAILED]: [
    { label: 'Passed', value: EInterviewResult.PASSED },
    { label: 'On Hold', value: EInterviewResult.ON_HOLD },
  ],
};

export const JOB_APPLICATION_INTERVIEW_MESSAGES = {
  SECTION_TITLE: 'Interviews',
  NO_ROUNDS: 'No interview scheduled yet.',
  SHORTLIST_FIRST: 'Shortlist the application to schedule one.',
  TEST_FIRST:
    'The MCQ test comes first. Interviews open once the candidate passes it, or once you skip it from the MCQ test tab.',
  TEST_OPEN:
    'An MCQ test is not decided yet. Pass, fail or cancel it before scheduling.',
  TEST_FAILED:
    'The candidate failed the latest MCQ test. Send a retest, correct the result, or reject the application.',
  ROUND_OPEN:
    'The next round can be scheduled once this round has a pass or fail result.',
  EDIT_FEEDBACK: 'Edit Feedback',
  FEEDBACK_TITLE: 'Feedback (internal)',
  FEEDBACK_HIDDEN: 'Only HR sees this.',
  NO_FEEDBACK: 'No feedback yet.',
  RATING: (rating: number) => `${rating} / 5`,
  ROUND_TITLE: (round: number, type: string) => `Round ${round} · ${type}`,
  DURATION: (minutes: number) => `${minutes} min`,
  SCHEDULED_BY: 'Scheduled',
  RESCHEDULED: (from: string, to: string) =>
    `Rescheduled from ${from} to ${to}`,
  CANCELLED: 'Cancelled',
  CANCELLED_AUTOMATICALLY: 'Cancelled when the application closed',
  ON_HOLD: 'Put on hold',
  FEEDBACK_BY: 'Feedback',
  RESULT: {
    [EInterviewStatus.PASSED]: 'Passed',
    [EInterviewStatus.FAILED]: 'Failed',
  } as Partial<Record<EInterviewStatus, string>>,
  INTERVIEWER: 'Interviewer',
  WITH: (name: string) => `with ${name}`,
  UPCOMING: 'Upcoming',
  EMPTY_HINT: 'Rounds you schedule show here with the time, place and result.',
  /** "Changed from Interview Passed to Interview Failed" */
  CHANGED: (from: string, to: string) => `Changed from ${from} to ${to}`,
  NOTE_FOR_CANDIDATE: 'Note for the candidate',
  JOIN: 'Open link',
  CANDIDATE_SEES: 'The candidate sees this note.',
  HINT: {
    SCHEDULE:
      'The candidate sees the round, time, mode, place or link, interviewer and your note.',
    RESCHEDULE_REASON: 'Required. The candidate sees the reason.',
    CANCEL_REASON: 'Required. The candidate sees the reason.',
    RESULT_NOTE:
      'Optional. The candidate sees this with your name and the time.',
    CHANGE_REASON:
      'Required. Say why the result is wrong. The candidate sees the new result with this reason; the first result stays in the history.',
    FEEDBACK: 'Internal. The candidate never sees the rating or the comments.',
    PHONE:
      'The interviewer calls the candidate on their registered mobile number.',
    EXTERNAL: 'Type the name when the interviewer is not an employee.',
  },
  LOADING: {
    SCHEDULE: { title: 'Scheduling', message: 'Saving the interview…' },
    RESCHEDULE: { title: 'Rescheduling', message: 'Saving the new details…' },
    CANCEL: { title: 'Cancelling', message: 'Cancelling the interview…' },
    FEEDBACK: { title: 'Saving', message: 'Saving the feedback…' },
    RESULT: { title: 'Saving', message: 'Saving the result…' },
    CHANGE: { title: 'Changing result', message: 'Saving the new result…' },
  },
  ERROR: {
    LOAD: 'Could not load the interviews.',
    SAVE: 'Could not save the interview.',
    IN_PAST: 'Pick a date and time in the future.',
    LOCATION: 'Add the address for an in-person interview.',
    LINK: 'Add the meeting link for a video interview.',
    LINK_FORMAT: 'The meeting link must start with http:// or https://',
    INTERVIEWER: 'Pick an employee or type the interviewer name.',
    REASON: 'Add a reason.',
    RATING: 'Pick a rating.',
    ROUND: 'Pick the round.',
    NEW_RESULT: 'Pick the new result.',
  },
} as const;

/** A link HR types must be a web link, so the candidate's page never opens anything else. */
export const JOB_APPLICATION_INTERVIEW_LINK_PATTERN = /^https?:\/\/\S+$/i;
