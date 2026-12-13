import { EOfferEventKind } from '@features/career-portal/types/candidate-offer.enum';
import { EJobApplicationCardNoteTone } from '../types/job-application.enum';
import { IJobApplicationCardNoteToneStyle } from '../types/job-application.interface';

/** Colours of a note and a timeline step by tone. */
export const JOB_APPLICATION_CARD_NOTE_TONE: Record<
  EJobApplicationCardNoteTone,
  IJobApplicationCardNoteToneStyle
> = {
  [EJobApplicationCardNoteTone.NEUTRAL]: {
    box: 'bg-surface-50',
    chip: 'bg-surface-100 text-content-secondary',
    icon: 'pi pi-comment',
    iconBox: 'bg-surface-200 text-content-secondary',
  },
  [EJobApplicationCardNoteTone.INFO]: {
    box: 'bg-sky-50',
    chip: 'bg-sky-100 text-sky-800',
    icon: 'pi pi-info-circle',
    iconBox: 'bg-sky-500 text-white',
  },
  [EJobApplicationCardNoteTone.SUCCESS]: {
    box: 'bg-green-50',
    chip: 'bg-green-100 text-green-800',
    icon: 'pi pi-check-circle',
    iconBox: 'bg-green-600 text-white',
  },
  [EJobApplicationCardNoteTone.WARNING]: {
    box: 'bg-amber-50',
    chip: 'bg-amber-100 text-amber-800',
    icon: 'pi pi-exclamation-circle',
    iconBox: 'bg-amber-500 text-white',
  },
  [EJobApplicationCardNoteTone.DANGER]: {
    box: 'bg-red-50',
    chip: 'bg-red-100 text-red-700',
    icon: 'pi pi-times-circle',
    iconBox: 'bg-red-600 text-white',
  },
  [EJobApplicationCardNoteTone.INTERNAL]: {
    box: 'bg-violet-50',
    chip: 'bg-violet-100 text-violet-800',
    icon: 'pi pi-lock',
    iconBox: 'bg-violet-600 text-white',
  },
};

/** Section headings inside a test, interview or offer card. */
export const JOB_APPLICATION_CARD_TEXT = {
  TIMELINE: 'Timeline',
  DISCUSSION: 'Notes & discussion',
} as const;

/** Value colours for a score against the pass marks. */
export const JOB_APPLICATION_CARD_VALUE_CLASS = {
  GOOD: 'text-green-700',
  BAD: 'text-red-600',
} as const;

/** Labels and icons of the MCQ test card. */
export const JOB_APPLICATION_TEST_CARD = {
  SCORE: { label: 'Score', icon: 'pi pi-chart-pie' },
  PASS_MARKS: { label: 'Pass marks', icon: 'pi pi-flag' },
  CORRECT: { label: 'Answers', icon: 'pi pi-check-square' },
  QUESTIONS: { label: 'Questions', icon: 'pi pi-list' },
  TIME: { label: 'Time limit', icon: 'pi pi-stopwatch' },
  /** Timeline steps. */
  STEP: {
    SENT: { label: 'Sent', icon: 'pi pi-send' },
    STARTED: { label: 'Started', icon: 'pi pi-play' },
    SUBMITTED: { label: 'Submitted', icon: 'pi pi-inbox' },
    AUTO_SUBMITTED: { label: 'Auto-submitted', icon: 'pi pi-stopwatch' },
    PASSED: { label: 'Passed', icon: 'pi pi-check' },
    FAILED: { label: 'Failed', icon: 'pi pi-times' },
    CANCELLED: { label: 'Cancelled', icon: 'pi pi-ban' },
    /** "Changed to Passed" */
    CHANGED: (to: string) => ({
      label: `Changed to ${to}`,
      icon: 'pi pi-sync',
    }),
  },
  /** The chip on HR's note, by the decision it was written with (not the result now). */
  NOTE_LABEL: {
    PASSED: 'Reason for passing',
    FAILED: 'Reason for failing',
    CANCELLED: 'Reason for cancelling',
  },
  /** "Changed Failed → Passed" */
  RESULT_CHANGE_LABEL: (from: string, to: string) =>
    `Result changed: ${from} → ${to}`,
  /** Short result words for the change chip and step. */
  RESULT_WORD: {
    PASSED: 'Passed',
    FAILED: 'Failed',
  },
  NOT_SCORED: 'Not submitted yet',
  SCORE_VALUE: (score: string, percent: number) => `${score} (${percent}%)`,
  QUESTIONS_VALUE: (count: number, marks: number) =>
    `${count} · ${marks} mark${marks === 1 ? '' : 's'} each`,
  MINUTES: (minutes: number) => `${minutes} min`,
  NOTE: 'Note',
  TAB_SWITCH: 'During the test',
  RESULT_CHANGED: 'Result corrected',
} as const;

/** Labels and icons of an interview round card. */
export const JOB_APPLICATION_INTERVIEW_CARD = {
  WHEN: { label: 'Date & time', icon: 'pi pi-calendar' },
  DURATION: { label: 'Duration', icon: 'pi pi-clock' },
  MODE: { label: 'Mode' },
  INTERVIEWER: { label: 'Interviewer', icon: 'pi pi-user' },
  LINK: { label: 'Meeting link', icon: 'pi pi-link' },
  LOCATION: { label: 'Address', icon: 'pi pi-map-marker' },
  RATING: { label: 'Rating (internal)', icon: 'pi pi-star' },
  RATING_VALUE: (rating: number) => `${rating} / 5`,
  NOTE_FOR_CANDIDATE: 'Note for the candidate',
  RESULT: 'Result note',
  ON_HOLD: 'On hold',
  CANCELLED: 'Cancelled',
  RESCHEDULED: 'Rescheduled',
  RESULT_CHANGED: 'Result corrected',
  FEEDBACK: 'Feedback · only HR sees this',
  UPCOMING: 'Upcoming',
  /** Timeline steps. */
  STEP: {
    SCHEDULED: { label: 'Scheduled', icon: 'pi pi-calendar-plus' },
    HELD: { label: 'Held', icon: 'pi pi-comments' },
    FEEDBACK: { label: 'Feedback added', icon: 'pi pi-pencil' },
    PASSED: { label: 'Passed', icon: 'pi pi-check' },
    FAILED: { label: 'Failed', icon: 'pi pi-times' },
    ON_HOLD: { label: 'Put on hold', icon: 'pi pi-pause' },
    CANCELLED: { label: 'Cancelled', icon: 'pi pi-ban' },
  },
} as const;

/** Labels and icons of the offer card. */
export const JOB_APPLICATION_OFFER_CARD = {
  GROSS: { label: 'Gross / month', icon: 'pi pi-wallet' },
  TAKE_HOME: { label: 'Take-home / month', icon: 'pi pi-money-bill' },
  CTC: { label: 'CTC / year', icon: 'pi pi-chart-line' },
  JOINING: { label: 'Joining date', icon: 'pi pi-calendar-plus' },
  REPLY_BY: { label: 'Valid till', icon: 'pi pi-hourglass' },
  LOCATION: { label: 'Work location', icon: 'pi pi-map-marker' },
  DESIGNATION: { label: 'Designation', icon: 'pi pi-id-card' },
  PROBATION: { label: 'Probation', icon: 'pi pi-user-edit' },
  NOTICE: { label: 'Notice period', icon: 'pi pi-sign-out' },
  OTHER_TERMS: { label: 'Other terms', icon: 'pi pi-align-left' },
  COUNTER_TEXT: (asks: string[], message: string) =>
    asks.length ? `${asks.join(' · ')}\n${message}` : message,
  EXPIRED: 'Offer expired',
  /** Timeline steps, by what happened. */
  STEP: {
    [EOfferEventKind.SENT]: {
      label: 'Sent',
      icon: 'pi pi-send',
      tone: EJobApplicationCardNoteTone.INFO,
    },
    [EOfferEventKind.COUNTERED]: {
      label: 'Asked for changes',
      icon: 'pi pi-comments',
      tone: EJobApplicationCardNoteTone.WARNING,
    },
    [EOfferEventKind.KEPT]: {
      label: 'Kept as it is',
      icon: 'pi pi-reply',
      tone: EJobApplicationCardNoteTone.NEUTRAL,
    },
    [EOfferEventKind.ACCEPTED]: {
      label: 'Accepted',
      icon: 'pi pi-check',
      tone: EJobApplicationCardNoteTone.SUCCESS,
    },
    [EOfferEventKind.DECLINED]: {
      label: 'Declined',
      icon: 'pi pi-times',
      tone: EJobApplicationCardNoteTone.DANGER,
    },
    [EOfferEventKind.WITHDRAWN]: {
      label: 'Withdrawn',
      icon: 'pi pi-ban',
      tone: EJobApplicationCardNoteTone.NEUTRAL,
    },
    [EOfferEventKind.AMENDED]: {
      label: 'Terms changed',
      icon: 'pi pi-pencil',
      tone: EJobApplicationCardNoteTone.WARNING,
    },
  },
  /** The chip and colour of each step's note. */
  EVENT: {
    [EOfferEventKind.SENT]: {
      label: 'Note with the offer',
      tone: EJobApplicationCardNoteTone.INFO,
    },
    [EOfferEventKind.COUNTERED]: {
      label: 'Asked for changes',
      tone: EJobApplicationCardNoteTone.WARNING,
    },
    [EOfferEventKind.KEPT]: {
      label: 'Kept the offer',
      tone: EJobApplicationCardNoteTone.NEUTRAL,
    },
    [EOfferEventKind.ACCEPTED]: {
      label: 'Accepted',
      tone: EJobApplicationCardNoteTone.SUCCESS,
    },
    [EOfferEventKind.DECLINED]: {
      label: 'Declined',
      tone: EJobApplicationCardNoteTone.DANGER,
    },
    [EOfferEventKind.WITHDRAWN]: {
      label: 'Withdrawn',
      tone: EJobApplicationCardNoteTone.NEUTRAL,
    },
    [EOfferEventKind.AMENDED]: {
      label: 'Terms changed',
      tone: EJobApplicationCardNoteTone.WARNING,
    },
  },
} as const;
