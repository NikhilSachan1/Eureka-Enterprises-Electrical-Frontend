import {
  EJobApplicationStageTone,
  ERecruitmentViewer,
} from '../types/recruitment-card.enum';
import { IJobApplicationStageToneStyle } from '../types/recruitment-card.interface';
import { ECandidateAutoSubmitReason } from '@features/recruitment-shared/types/candidate-test.enum';
import { EOfferEventKind } from '@features/recruitment-shared/types/candidate-offer.enum';
import { EJoiningEventKind } from '@features/recruitment-shared/types/candidate-joining.enum';
import { EJobApplicationCardNoteTone } from '@features/recruitment-shared/types/recruitment-card.enum';

const TONE = EJobApplicationCardNoteTone;

/** Words that change with who reads the card. */
export const RECRUITMENT_CARD_VIEWER_TEXT: Record<
  ERecruitmentViewer,
  {
    /** How the candidate's own actions are signed. */
    candidate: (name: string) => string;
    failedWord: string;
    passedWord: string;
    noteForCandidate: string;
    notScored: string;
    scoreLabel: string;
  }
> = {
  [ERecruitmentViewer.HR]: {
    candidate: name => name,
    failedWord: 'Failed',
    passedWord: 'Passed',
    noteForCandidate: 'Note for the candidate',
    notScored: 'Not submitted yet',
    scoreLabel: 'Score',
  },
  [ERecruitmentViewer.CANDIDATE]: {
    candidate: () => 'You',
    failedWord: 'Not cleared',
    passedWord: 'Passed',
    noteForCandidate: 'Note from HR',
    notScored: 'Not marked yet',
    scoreLabel: 'Your score',
  },
};

/** The MCQ test card, for HR and the candidate. */
export const RECRUITMENT_TEST_CARD = {
  FIELD: {
    SCORE: { icon: 'pi pi-chart-pie' },
    PASS_MARKS: { label: 'Pass marks', icon: 'pi pi-flag' },
    CORRECT: { label: 'Answers', icon: 'pi pi-check-square' },
    QUESTIONS: { label: 'Questions', icon: 'pi pi-list' },
    TIME: { label: 'Time limit', icon: 'pi pi-stopwatch' },
    LEVELS: { label: 'Level', icon: 'pi pi-chart-bar' },
  },
  STEP: {
    SENT: { label: 'Sent', icon: 'pi pi-send' },
    STARTED: { label: 'Started', icon: 'pi pi-play' },
    SUBMITTED: { label: 'Submitted', icon: 'pi pi-inbox' },
    AUTO_SUBMITTED: {
      label: 'Submitted automatically',
      icon: 'pi pi-stopwatch',
    },
    PASSED: { icon: 'pi pi-check' },
    FAILED: { icon: 'pi pi-times' },
    CANCELLED: { label: 'Cancelled', icon: 'pi pi-ban' },
    /** "Changed to Passed" */
    CHANGED: (to: string) => ({
      label: `Changed to ${to}`,
      icon: 'pi pi-sync',
    }),
  },
  NOTE: {
    PASSED: 'Reason for passing',
    FAILED: (word: string) => `Reason for ${word.toLowerCase()}`,
    CANCELLED: 'Reason for cancelling',
    AUTO_SUBMITTED: 'Submitted automatically',
    TAB_SWITCH: 'During the test',
    /** "Result changed: Failed → Passed" */
    CHANGED: (from: string, to: string) => `Result changed: ${from} → ${to}`,
  },
  AUTO_SUBMIT_REASON: {
    [ECandidateAutoSubmitReason.TIME_UP]:
      'The time ran out, so the saved answers were submitted.',
    [ECandidateAutoSubmitReason.TAB_SWITCH]:
      'The test tab was left too often, so the saved answers were submitted.',
  } as Record<ECandidateAutoSubmitReason, string>,
  TAB_SWITCHES: (count: number, limit: number | null) =>
    `Left the test tab ${count === 1 ? 'once' : `${count} times`}${
      limit === null ? '' : ` (limit ${limit})`
    }. HR sees this.`,
  SCORE: (score: number, total: number, percent: number) =>
    `${score} / ${total} (${percent}%)`,
  CORRECT: (correct: number, answered: number) =>
    `${correct} correct · ${answered} answered`,
  QUESTIONS: (count: number, marks: number | null) =>
    marks === null
      ? `${count}`
      : `${count} · ${marks} mark${marks === 1 ? '' : 's'} each`,
  MINUTES: (minutes: number) => `${minutes} min`,
} as const;

/** An interview round card, for HR and the candidate. */
export const RECRUITMENT_INTERVIEW_CARD = {
  FIELD: {
    WHEN: { label: 'Date & time', icon: 'pi pi-calendar' },
    DURATION: { label: 'Duration', icon: 'pi pi-clock' },
    MODE: { label: 'Mode' },
    INTERVIEWER: { label: 'Interviewer', icon: 'pi pi-user' },
    LINK: { label: 'Meeting link', icon: 'pi pi-link' },
    LOCATION: { label: 'Address', icon: 'pi pi-map-marker' },
    RATING: { label: 'Rating (internal)', icon: 'pi pi-star' },
  },
  STEP: {
    SCHEDULED: { label: 'Scheduled', icon: 'pi pi-calendar-plus' },
    RESCHEDULED: { label: 'Rescheduled', icon: 'pi pi-calendar' },
    HELD: { label: 'Held', icon: 'pi pi-comments' },
    FEEDBACK: { label: 'Feedback added', icon: 'pi pi-pencil' },
    ON_HOLD: { label: 'Put on hold', icon: 'pi pi-pause' },
    PASSED: { icon: 'pi pi-check' },
    FAILED: { icon: 'pi pi-times' },
    CHANGED: (to: string) => ({
      label: `Changed to ${to}`,
      icon: 'pi pi-sync',
    }),
    CANCELLED: { label: 'Cancelled', icon: 'pi pi-ban' },
  },
  NOTE: {
    RESCHEDULED: 'Rescheduled',
    RESCHEDULED_DETAIL: (when: string) => `New time: ${when}`,
    ON_HOLD: 'On hold',
    RESULT: (word: string) => `Result: ${word}`,
    CHANGED: (from: string, to: string) => `Result changed: ${from} → ${to}`,
    CANCELLED: 'Cancelled',
    CANCELLED_AUTOMATICALLY: 'Cancelled when the application closed',
    FEEDBACK: 'Feedback · only HR sees this',
  },
  RATING: (rating: number) => `${rating} / 5`,
  DURATION: (minutes: number) => `${minutes} min`,
} as const;

/** The offer card, for HR and the candidate. */
export const RECRUITMENT_OFFER_CARD = {
  FIELD: {
    GROSS: { label: 'Gross / month', icon: 'pi pi-wallet' },
    TAKE_HOME: { label: 'Take-home / month', icon: 'pi pi-money-bill' },
    CTC: { label: 'CTC / year', icon: 'pi pi-chart-line' },
    JOINING: { label: 'Joining date', icon: 'pi pi-calendar-plus' },
    REPLY_BY: { label: 'Reply by', icon: 'pi pi-hourglass' },
    DESIGNATION: { label: 'Designation', icon: 'pi pi-id-card' },
    LOCATION: { label: 'Work location', icon: 'pi pi-map-marker' },
    PROBATION: { label: 'Probation', icon: 'pi pi-user-edit' },
    NOTICE: { label: 'Notice period', icon: 'pi pi-sign-out' },
    OTHER_TERMS: { label: 'Other terms', icon: 'pi pi-align-left' },
  },
  /** "+₹2,000 vs v1" */
  GROSS_CHANGE: (change: string, version: number) => `${change} vs v${version}`,
  EXPIRED: 'Offer expired',
  EXPIRED_HINT:
    'The offer has expired without a reply. Send a revised offer with a new date, or withdraw it.',
  STEP: {
    [EOfferEventKind.SENT]: {
      label: 'Sent',
      icon: 'pi pi-send',
      tone: TONE.INFO,
    },
    [EOfferEventKind.COUNTERED]: {
      label: 'Asked for changes',
      icon: 'pi pi-comments',
      tone: TONE.WARNING,
    },
    [EOfferEventKind.KEPT]: {
      label: 'Kept as it is',
      icon: 'pi pi-reply',
      tone: TONE.NEUTRAL,
    },
    [EOfferEventKind.ACCEPTED]: {
      label: 'Accepted',
      icon: 'pi pi-check',
      tone: TONE.SUCCESS,
    },
    [EOfferEventKind.DECLINED]: {
      label: 'Declined',
      icon: 'pi pi-times',
      tone: TONE.DANGER,
    },
    [EOfferEventKind.WITHDRAWN]: {
      label: 'Withdrawn',
      icon: 'pi pi-ban',
      tone: TONE.NEUTRAL,
    },
    [EOfferEventKind.AMENDED]: {
      label: 'Terms changed',
      icon: 'pi pi-pencil',
      tone: TONE.WARNING,
    },
  },
  /** The chip of each step's note. */
  NOTE: {
    [EOfferEventKind.SENT]: 'Note with the offer',
    [EOfferEventKind.COUNTERED]: 'Asked for changes',
    [EOfferEventKind.KEPT]: 'Kept the offer',
    [EOfferEventKind.ACCEPTED]: 'Accepted',
    [EOfferEventKind.DECLINED]: 'Declined',
    [EOfferEventKind.WITHDRAWN]: 'Withdrawn',
    [EOfferEventKind.AMENDED]: 'Terms changed',
  } as Record<EOfferEventKind, string>,
} as const;

/** The appointment letter card, for HR and the candidate. */
export const RECRUITMENT_JOINING_CARD = {
  FIELD: {
    REF: { label: 'Reference', icon: 'pi pi-hashtag' },
    JOINING: { label: 'Joining date', icon: 'pi pi-calendar-plus' },
    DESIGNATION: { label: 'Designation', icon: 'pi pi-id-card' },
    LOCATION: { label: 'Work location', icon: 'pi pi-map-marker' },
    ISSUED: { label: 'Issued on', icon: 'pi pi-send' },
    ACCEPTED: { label: 'Accepted on', icon: 'pi pi-check-circle' },
    JOINED: { label: 'Joined on', icon: 'pi pi-user-plus' },
    EMPLOYEE: { label: 'Employee code', icon: 'pi pi-id-card' },
    NEXT_EMPLOYEE: {
      label: 'Employee code (on joining)',
      icon: 'pi pi-id-card',
    },
  },
  STEP: {
    [EJoiningEventKind.SENT]: {
      label: 'Released',
      icon: 'pi pi-send',
      tone: TONE.INFO,
    },
    [EJoiningEventKind.ACCEPTED]: {
      label: 'Accepted',
      icon: 'pi pi-check',
      tone: TONE.SUCCESS,
    },
    [EJoiningEventKind.REISSUED]: {
      label: 'Issued again',
      icon: 'pi pi-refresh',
      tone: TONE.WARNING,
    },
    [EJoiningEventKind.JOINED]: {
      label: 'Joined',
      icon: 'pi pi-user-plus',
      tone: TONE.SUCCESS,
    },
    [EJoiningEventKind.CANCELLED]: {
      label: 'Cancelled',
      icon: 'pi pi-ban',
      tone: TONE.NEUTRAL,
    },
  },
  NOTE: {
    [EJoiningEventKind.SENT]: 'Note with the letter',
    [EJoiningEventKind.ACCEPTED]: 'Accepted',
    [EJoiningEventKind.REISSUED]: 'Terms changed',
    [EJoiningEventKind.JOINED]: 'Joining note',
    [EJoiningEventKind.CANCELLED]: 'Cancelled',
  } as Record<EJoiningEventKind, string>,
} as const;

/** Pill and icon colours of a stage card. */
export const JOB_APPLICATION_STAGE_TONE_STYLE: Record<
  EJobApplicationStageTone,
  IJobApplicationStageToneStyle
> = {
  [EJobApplicationStageTone.DONE]: {
    pill: 'bg-green-50 text-green-700 ring-1 ring-green-200',
    icon: 'bg-green-100 text-green-700',
    dot: 'bg-green-500',
  },
  [EJobApplicationStageTone.WAITING]: {
    pill: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200',
    icon: 'bg-sky-100 text-sky-700',
    dot: 'bg-sky-500',
  },
  [EJobApplicationStageTone.ACTION]: {
    pill: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
    icon: 'bg-amber-100 text-amber-700',
    dot: 'bg-amber-500',
  },
  [EJobApplicationStageTone.FAILED]: {
    pill: 'bg-red-50 text-red-700 ring-1 ring-red-200',
    icon: 'bg-red-100 text-red-700',
    dot: 'bg-red-500',
  },
  [EJobApplicationStageTone.CANCELLED]: {
    pill: 'bg-orange-50 text-orange-700 ring-1 ring-orange-200',
    icon: 'bg-orange-100 text-orange-700',
    dot: 'bg-orange-500',
  },
  [EJobApplicationStageTone.INFO]: {
    pill: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
    icon: 'bg-violet-100 text-violet-700',
    dot: 'bg-violet-500',
  },
  [EJobApplicationStageTone.IDLE]: {
    pill: 'bg-surface-100 text-content-secondary ring-1 ring-border',
    icon: 'bg-surface-100 text-content-secondary',
    dot: 'bg-surface-400',
  },
};

/** Who took an action on an application or test, and when: "Shortlisted by Asha Verma · 10 Dec 2026, 12:30 pm". */
export const RECRUITMENT_ACTION_BY = (
  action: string,
  byName: string,
  at: string
): string => `${action} by ${byName} · ${at}`;
