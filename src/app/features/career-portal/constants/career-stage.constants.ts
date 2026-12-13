import { JOURNEY_STEP_INDEX } from './application-journey.constants';
import { EJourneyStepState } from '../types/application-journey.enum';
import {
  ECandidateApplicationStatus,
  ECareerStage,
} from '../types/candidate-application.enum';
import {
  ICareerProgressStyle,
  ICareerStageDef,
  ICareerStageStateStyle,
} from '../types/candidate.interface';

const IDX = JOURNEY_STEP_INDEX;

/** The candidate's five stages, in order. Applied, review and shortlist read as one. */
export const CAREER_STAGES: readonly ICareerStageDef[] = [
  {
    key: ECareerStage.APPLICATION,
    title: 'Application',
    icon: 'pi pi-file-edit',
    steps: [IDX.APPLIED, IDX.REVIEW, IDX.SHORTLIST],
  },
  {
    key: ECareerStage.TEST,
    title: 'MCQ test',
    icon: 'pi pi-list-check',
    steps: [IDX.TEST],
  },
  {
    key: ECareerStage.INTERVIEW,
    title: 'Interview',
    icon: 'pi pi-users',
    steps: [IDX.INTERVIEW],
  },
  {
    key: ECareerStage.OFFER,
    title: 'Offer',
    icon: 'pi pi-file',
    steps: [IDX.OFFER],
  },
  {
    key: ECareerStage.JOINING,
    title: 'Joining',
    icon: 'pi pi-user-plus',
    steps: [IDX.HIRED],
  },
];

/**
 * The stage an HR note belongs to, by the status the application moved to. Notes on a
 * rejection or withdrawal go to the stage the application stopped at.
 */
export const CAREER_NOTE_STAGE: Partial<
  Record<ECandidateApplicationStatus, ECareerStage>
> = {
  [ECandidateApplicationStatus.APPLIED]: ECareerStage.APPLICATION,
  [ECandidateApplicationStatus.IN_REVIEW]: ECareerStage.APPLICATION,
  [ECandidateApplicationStatus.SHORTLISTED]: ECareerStage.APPLICATION,
  [ECandidateApplicationStatus.INTERVIEW]: ECareerStage.INTERVIEW,
  [ECandidateApplicationStatus.OFFERED]: ECareerStage.OFFER,
  [ECandidateApplicationStatus.HIRED]: ECareerStage.JOINING,
};

/** A note with these statuses closed the application: it belongs to the stage it closed at. */
export const CAREER_CLOSING_STATUSES: readonly ECandidateApplicationStatus[] = [
  ECandidateApplicationStatus.REJECTED,
  ECandidateApplicationStatus.WITHDRAWN,
];

/** Words, badge and progress segment per stage state. */
export const CAREER_STAGE_STATE: Record<
  EJourneyStepState,
  ICareerStageStateStyle
> = {
  [EJourneyStepState.DONE]: {
    label: 'Done',
    badge: 'bg-green-50 text-green-700 ring-green-200',
    bar: 'bg-green-500',
  },
  [EJourneyStepState.CURRENT]: {
    label: 'In progress',
    badge: 'bg-primary-50 text-primary-700 ring-primary-200',
    bar: 'bg-primary-500',
  },
  [EJourneyStepState.WAITING]: {
    label: 'Waiting',
    badge: 'bg-amber-50 text-amber-700 ring-amber-200',
    bar: 'bg-amber-400',
  },
  [EJourneyStepState.FAILED]: {
    label: 'Not cleared',
    badge: 'bg-red-50 text-red-700 ring-red-200',
    bar: 'bg-red-500',
  },
  [EJourneyStepState.STOPPED]: {
    label: 'Stopped',
    badge: 'bg-surface-100 text-content-secondary ring-surface-200',
    bar: 'bg-surface-300',
  },
  [EJourneyStepState.SKIPPED]: {
    label: 'Skipped',
    badge: 'bg-surface-100 text-content-secondary ring-surface-200',
    bar: 'bg-green-200',
  },
  [EJourneyStepState.UPCOMING]: {
    label: 'Not started',
    badge: 'bg-surface-100 text-content-secondary ring-surface-200',
    bar: 'bg-surface-200',
  },
};

/** States whose circle shows the decision (tick, cross, dash) instead of the stage icon. */
export const CAREER_STAGE_DECIDED_STATES: readonly EJourneyStepState[] = [
  EJourneyStepState.DONE,
  EJourneyStepState.FAILED,
  EJourneyStepState.STOPPED,
  EJourneyStepState.SKIPPED,
];

/** Words, icon and dot colour of a status change in a stage's progress list. */
export const CAREER_PROGRESS_STYLE: Record<
  ECandidateApplicationStatus,
  ICareerProgressStyle
> = {
  [ECandidateApplicationStatus.APPLIED]: {
    label: 'Applied',
    icon: 'pi pi-send',
    dot: 'bg-primary-50 text-primary-600 ring-primary-200',
  },
  [ECandidateApplicationStatus.IN_REVIEW]: {
    label: 'Moved to review',
    icon: 'pi pi-eye',
    dot: 'bg-sky-50 text-sky-600 ring-sky-200',
  },
  [ECandidateApplicationStatus.SHORTLISTED]: {
    label: 'Shortlisted',
    icon: 'pi pi-star',
    dot: 'bg-green-50 text-green-600 ring-green-200',
  },
  [ECandidateApplicationStatus.INTERVIEW]: {
    label: 'Moved to interviews',
    icon: 'pi pi-users',
    dot: 'bg-indigo-50 text-indigo-600 ring-indigo-200',
  },
  [ECandidateApplicationStatus.OFFERED]: {
    label: 'Offer sent',
    icon: 'pi pi-file',
    dot: 'bg-green-50 text-green-600 ring-green-200',
  },
  [ECandidateApplicationStatus.HIRED]: {
    label: 'Joined',
    icon: 'pi pi-check',
    dot: 'bg-green-50 text-green-600 ring-green-200',
  },
  [ECandidateApplicationStatus.REJECTED]: {
    label: 'Not selected',
    icon: 'pi pi-times',
    dot: 'bg-red-50 text-red-600 ring-red-200',
  },
  [ECandidateApplicationStatus.WITHDRAWN]: {
    label: 'Withdrawn',
    icon: 'pi pi-undo',
    dot: 'bg-surface-100 text-content-secondary ring-surface-200',
  },
};

/** Words on the stage cards: the same card HR sees, told to the candidate. */
export const CAREER_CARD_TEXT = {
  YOU: 'You',
  REASON: 'Reason',
  NOTE_FROM_HR: 'Note from HR',
  YOUR_MESSAGE: 'Your message',
  LATEST: 'Latest',
  UPCOMING: 'Upcoming',
  APPLICATION: {
    TITLE: 'Your application',
    UPDATES: 'Application updates',
    APPLIED: (day: string) => `Applied on ${day}`,
    FIELD: {
      JOB: { label: 'Job', icon: 'pi pi-briefcase' },
      LOCATION: { label: 'Location', icon: 'pi pi-map-marker' },
      APPLIED: { label: 'Applied on', icon: 'pi pi-calendar' },
    },
    /** Added to a rejection's label when HR later reopened the application. */
    REVERSED: (label: string) => `${label} · taken back`,
  },
  TEST: {
    SUBTITLE: (at: string) => `Sent on ${at}`,
    FIELD: {
      SCORE: { label: 'Your score', icon: 'pi pi-chart-pie' },
      QUESTIONS: { label: 'Questions', icon: 'pi pi-list' },
      TIME: { label: 'Time limit', icon: 'pi pi-stopwatch' },
    },
    NOT_SCORED: 'Not marked yet',
    SCORE: (score: number, total: number) => `${score} / ${total}`,
    MINUTES: (minutes: number) => `${minutes} min`,
    STEP: {
      SENT: { label: 'Sent to you', icon: 'pi pi-send' },
      STARTED: { label: 'You started', icon: 'pi pi-play' },
      SUBMITTED: { label: 'You submitted', icon: 'pi pi-inbox' },
      AUTO_SUBMITTED: {
        label: 'Submitted automatically',
        icon: 'pi pi-stopwatch',
      },
      PASSED: { label: 'Passed', icon: 'pi pi-check' },
      FAILED: { label: 'Not cleared', icon: 'pi pi-times' },
      CANCELLED: { label: 'Cancelled', icon: 'pi pi-ban' },
      CHANGED: (to: string) => ({
        label: `Changed to ${to}`,
        icon: 'pi pi-sync',
      }),
    },
    NOTE: {
      AUTO_SUBMITTED: 'Submitted for you',
      AWAY: 'During the test',
      PASSED: 'Reason for passing',
      FAILED: 'Reason for not clearing',
      CANCELLED: 'Reason for cancelling',
      CHANGED: 'Result changed',
      CHANGED_DETAIL: (from: string, to: string) => `From ${from} to ${to}`,
    },
    WORD_PASSED: 'Passed',
    WORD_FAILED: 'Not cleared',
  },
  SKIP: {
    TITLE: {
      TEST: 'MCQ test skipped',
      INTERVIEW: 'Interviews skipped',
    },
    SUBTITLE: (at: string) => `Skipped on ${at}`,
    STATUS: 'Skipped',
    STATUS_EARLIER: 'Skipped earlier',
    /** Shown under the title, not in HR's note: the skip no longer applies. */
    LATER: {
      TEST: 'A new test was sent to you after this, so this skip no longer applies.',
      INTERVIEW:
        'A new round was scheduled after this, so this skip no longer applies.',
    },
  },
  ROUND: {
    FIELD: {
      WHEN: { label: 'Date & time', icon: 'pi pi-calendar' },
      DURATION: { label: 'Duration', icon: 'pi pi-clock' },
      MODE: { label: 'Mode', icon: 'pi pi-desktop' },
      INTERVIEWER: { label: 'Interviewer', icon: 'pi pi-user' },
      ADDRESS: { label: 'Address', icon: 'pi pi-map-marker' },
      LINK: { label: 'Meeting link', icon: 'pi pi-link' },
    },
    STEP: {
      SCHEDULED: { label: 'Scheduled', icon: 'pi pi-calendar-plus' },
      RESCHEDULED: { label: 'Rescheduled', icon: 'pi pi-calendar' },
      CANCELLED: { label: 'Cancelled', icon: 'pi pi-ban' },
    },
    NOTE: {
      RESCHEDULED: 'Rescheduled',
      RESCHEDULED_DETAIL: (when: string) => `New time: ${when}`,
      CANCELLED: 'Cancelled',
      RESULT: (result: string) => `Result: ${result}`,
    },
    JOIN: 'Join meeting',
  },
  OFFER: {
    TITLE: (version: number) =>
      version > 1 ? `Job offer · version ${version}` : 'Job offer',
    SUBTITLE: (at: string, by: string) => `Sent on ${at} by ${by}`,
    FIELD: {
      DESIGNATION: { label: 'Designation', icon: 'pi pi-id-card' },
      GROSS: { label: 'Monthly gross', icon: 'pi pi-wallet' },
      TAKE_HOME: { label: 'Monthly take-home', icon: 'pi pi-money-bill' },
      CTC: { label: 'Yearly CTC', icon: 'pi pi-chart-line' },
      JOINING: { label: 'Joining date', icon: 'pi pi-calendar' },
      REPLY_BY: { label: 'Reply by', icon: 'pi pi-hourglass' },
      LOCATION: { label: 'Work location', icon: 'pi pi-map-marker' },
      PROBATION: { label: 'Probation', icon: 'pi pi-clock' },
      NOTICE: { label: 'Notice period', icon: 'pi pi-sign-out' },
      OTHER_TERMS: { label: 'Other terms', icon: 'pi pi-align-left' },
    },
    LETTER: 'Offer letter',
    BREAKUP: 'Salary breakup',
  },
  JOINING: {
    TITLE: 'Appointment letter',
    SUBTITLE: (day: string) => `Report on ${day}`,
    VIEW: 'Appointment letter',
  },
} as const;

export const CAREER_STAGE_TEXT = {
  STAGE_OF: (stage: number, total: number) => `Stage ${stage} of ${total}`,
  CURRENT: 'You are here',
  /** The joining stage before HR releases the appointment letter. */
  LETTER_DUE: 'Appointment letter on your joining day',
  UPDATES: 'Updates',
  EMPTY_DONE: 'Nothing from HR at this stage.',
  EMPTY_UPCOMING:
    'You have not reached this stage yet. It opens once the stage before it is done.',
  APPLIED: (day: string) => `Applied ${day}`,
  UPDATED: (day: string) => `Updated ${day}`,
  STAGES_LABEL: 'Application stages',
} as const;
