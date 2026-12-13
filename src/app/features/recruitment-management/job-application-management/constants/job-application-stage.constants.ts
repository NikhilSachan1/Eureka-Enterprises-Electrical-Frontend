import { ECandidateTestStatus } from '@features/career-portal/types/candidate-test.enum';
import { EInterviewStatus } from '@features/career-portal/types/candidate-interview.enum';
import { EOfferStatus } from '@features/career-portal/types/candidate-offer.enum';
import { ENextStepTone } from '@features/career-portal/types/application-journey.enum';
import { EJobApplicationStageTone } from '../types/job-application.enum';
import {
  IJobApplicationNowToneStyle,
  IJobApplicationStageToneStyle,
} from '../types/job-application.interface';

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

/** A test's status: tone and a short pill (the card already says it is a test). */
export const JOB_APPLICATION_TEST_STAGE: Record<
  ECandidateTestStatus,
  { tone: EJobApplicationStageTone; label: string }
> = {
  [ECandidateTestStatus.SENT]: {
    tone: EJobApplicationStageTone.WAITING,
    label: 'Sent',
  },
  [ECandidateTestStatus.IN_PROGRESS]: {
    tone: EJobApplicationStageTone.WAITING,
    label: 'In progress',
  },
  [ECandidateTestStatus.SUBMITTED]: {
    tone: EJobApplicationStageTone.ACTION,
    label: 'Submitted',
  },
  [ECandidateTestStatus.PASSED]: {
    tone: EJobApplicationStageTone.DONE,
    label: 'Passed',
  },
  [ECandidateTestStatus.FAILED]: {
    tone: EJobApplicationStageTone.FAILED,
    label: 'Failed',
  },
  [ECandidateTestStatus.CANCELLED]: {
    tone: EJobApplicationStageTone.CANCELLED,
    label: 'Cancelled',
  },
};

/** The latest round's status: tone and a short pill. */
export const JOB_APPLICATION_ROUND_STAGE: Record<
  EInterviewStatus,
  { tone: EJobApplicationStageTone; label: string }
> = {
  [EInterviewStatus.SCHEDULED]: {
    tone: EJobApplicationStageTone.WAITING,
    label: 'Scheduled',
  },
  [EInterviewStatus.COMPLETED]: {
    tone: EJobApplicationStageTone.ACTION,
    label: 'Result pending',
  },
  [EInterviewStatus.ON_HOLD]: {
    tone: EJobApplicationStageTone.ACTION,
    label: 'On hold',
  },
  [EInterviewStatus.PASSED]: {
    tone: EJobApplicationStageTone.DONE,
    label: 'Passed',
  },
  [EInterviewStatus.FAILED]: {
    tone: EJobApplicationStageTone.FAILED,
    label: 'Failed',
  },
  [EInterviewStatus.CANCELLED]: {
    tone: EJobApplicationStageTone.CANCELLED,
    label: 'Cancelled',
  },
};

/** The newest offer's status, as its stage card reads; an expired one needs HR. */
export const JOB_APPLICATION_OFFER_STAGE_TONE: Record<
  EOfferStatus,
  EJobApplicationStageTone
> = {
  [EOfferStatus.SENT]: EJobApplicationStageTone.WAITING,
  [EOfferStatus.COUNTERED]: EJobApplicationStageTone.ACTION,
  [EOfferStatus.ACCEPTED]: EJobApplicationStageTone.DONE,
  [EOfferStatus.DECLINED]: EJobApplicationStageTone.FAILED,
  [EOfferStatus.REVISED]: EJobApplicationStageTone.INFO,
  [EOfferStatus.WITHDRAWN]: EJobApplicationStageTone.CANCELLED,
};

/** An offer version's pill on HR's cards: short, since the card says it is an offer. */
export const JOB_APPLICATION_OFFER_STATUS_LABEL: Record<EOfferStatus, string> =
  {
    [EOfferStatus.SENT]: 'Awaiting reply',
    [EOfferStatus.COUNTERED]: 'Changes asked',
    [EOfferStatus.ACCEPTED]: 'Accepted',
    [EOfferStatus.DECLINED]: 'Declined',
    [EOfferStatus.REVISED]: 'Revised',
    [EOfferStatus.WITHDRAWN]: 'Withdrawn',
  };

/** The "right now" card's dot and heading colour. */
export const JOB_APPLICATION_NOW_TONE_STYLE: Record<
  ENextStepTone,
  IJobApplicationNowToneStyle
> = {
  [ENextStepTone.ACTION]: { dot: 'bg-amber-400', eyebrow: 'text-amber-300' },
  [ENextStepTone.WAITING]: { dot: 'bg-sky-400', eyebrow: 'text-sky-300' },
  [ENextStepTone.GOOD]: { dot: 'bg-green-400', eyebrow: 'text-green-300' },
  [ENextStepTone.CLOSED]: { dot: 'bg-slate-400', eyebrow: 'text-slate-300' },
};

/** Words on the stage cards and the "right now" card. */
export const JOB_APPLICATION_STAGE_TEXT = {
  EMPTY: '—',
  NOT_REACHED: 'Not reached',
  /** The foot of a stage card. */
  VIEW: 'View details',
  SHOWING: 'Showing below',
  NOW: 'Right now',
  /** "Right now · Your move" */
  NOW_HEADING: (badge: string) => `Right now · ${badge}`,
  /** The button on the "right now" card. */
  GO: (stage: string) => `Open ${stage}`,
  PROFILE_TO_REVIEW: 'To review',
  PROFILE_REVIEWED: 'Reviewed',
  FILES: (count: number) => `${count} file${count === 1 ? '' : 's'}`,
  APPLIED_ON: (day: string) => `Applied on ${day}`,
  NO_TEST: 'No test sent',
  TEST_SENT_ON: (day: string) => `Sent on ${day}`,
  /** "34 / 40 · by Priya Sharma" */
  BY: (text: string, name: string | null) =>
    name ? `${text} · by ${name}` : text,
  NO_ROUND: 'No round yet',
  ROUNDS: (passed: number, total: number) => `${passed} of ${total} passed`,
  /** "Round 2 (Technical) with Amit Kulkarni" */
  ROUND_WITH: (round: string, interviewer: string) =>
    `${round} with ${interviewer}`,
  NO_OFFER: 'No offer yet',
  NO_LETTER: 'No letter yet',
  LETTER_TO_SEND: 'To send',
  JOINS_ON: (day: string) => `Joins on ${day}`,
  LETTER_SENT: (day: string, by: string) => `Letter sent on ${day} by ${by}`,
  LETTER_ACCEPTED: (day: string) => `Letter accepted on ${day}`,
  JOINED_ON: (day: string) => `Joined on ${day}`,
  SKIPPED: 'Skipped',
  SKIPPED_ON: (day: string) => `Skipped on ${day}`,
  PER_MONTH: (amount: string) => `${amount} / month`,
  OFFER_CAPTION: (version: number, by: string) =>
    `Version ${version} · sent by ${by}`,
} as const;

/** Labels of the figures on the "right now" card. */
export const JOB_APPLICATION_NOW_FACT_LABELS = {
  APPLIED_ON: 'Applied on',
  FILES: 'Files sent',
  JOB: 'Job',
  TEST: 'Test',
  SCORE: 'Score',
  PASS_MARKS: 'Pass marks',
  SENT_BY: 'Sent by',
  ROUND: 'Round',
  WHEN: 'When',
  INTERVIEWER: 'Interviewer',
  OFFERED: 'Offered gross',
  ASKED: 'Candidate asks',
  JOINING: 'Joining',
  REPLY_BY: 'Valid till',
  SKIPPED_BY: 'Skipped by',
  SKIPPED_ON: 'Skipped on',
  REASON: 'Reason',
  LETTER: 'Appointment letter',
  REFERENCE: 'Reference',
  EMPLOYEE_CODE: 'Employee code',
} as const;
