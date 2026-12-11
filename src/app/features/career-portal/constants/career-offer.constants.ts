import {
  EOfferEventKind,
  EOfferStatus,
  EOfferAmendField,
} from '../types/candidate-offer.enum';
import { IOfferStatusMeta } from '../types/career-offer.interface';

export const OFFER_STATUS_META: Record<EOfferStatus, IOfferStatusMeta> = {
  [EOfferStatus.SENT]: {
    label: 'Awaiting reply',
    tone: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  [EOfferStatus.COUNTERED]: {
    label: 'Counter-offer',
    tone: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  [EOfferStatus.ACCEPTED]: {
    label: 'Accepted',
    tone: 'bg-green-50 text-green-700 border-green-200',
  },
  [EOfferStatus.DECLINED]: {
    label: 'Declined',
    tone: 'bg-red-50 text-red-700 border-red-200',
  },
  [EOfferStatus.REVISED]: {
    label: 'Replaced by a newer version',
    tone: 'bg-surface-100 text-content-secondary border-border',
  },
  [EOfferStatus.WITHDRAWN]: {
    label: 'Withdrawn',
    tone: 'bg-surface-100 text-content-secondary border-border',
  },
};

export const OFFER_EXPIRED_META: IOfferStatusMeta = {
  label: 'Expired',
  tone: 'bg-surface-100 text-content-secondary border-border',
};

export const OFFER_TEXT = {
  TERMS: {
    DESIGNATION: 'Designation',
    LOCATION: 'Work location',
    JOINING: 'Joining date',
    VALID_UNTIL: 'Offer valid till',
    PROBATION: 'Probation',
    NOTICE: 'Notice period',
  },
  PROBATION: (months: number, noticeDays: number | null) =>
    `${months} month${months === 1 ? '' : 's'}${
      noticeDays === null ? '' : `, ${noticeDays} days notice during probation`
    }`,
  NO_PROBATION: 'No probation',
  NOTICE: (days: number) => (days ? `${days} days` : 'None'),
  SALARY: {
    BASIC: 'Basic',
    HRA: 'House rent allowance',
    CONVEYANCE: 'Conveyance allowance',
    MEDICAL: 'Medical allowance',
    SPECIAL: 'Special allowance',
    GROSS: 'Gross salary',
    EMPLOYEE_PF: 'Provident fund (your share)',
    EMPLOYEE_ESIC: 'ESIC (your share)',
    TAKE_HOME: 'Take-home',
    EMPLOYER_PF: 'Provident fund (company share)',
    EMPLOYER_ESIC: 'ESIC (company share)',
    CTC: 'Cost to company (CTC)',
  },
  CTC_HEADLINE: (amount: string) => `${amount} a year`,
  PER_MONTH: (amount: string) => `${amount} / month`,
  SENT_BY: (name: string, at: string) => `Sent by ${name} · ${at}`,
  BY: (name: string, at: string) => `by ${name} · ${at}`,
  AUTO: (at: string) => `automatically · ${at}`,
  EVENT: {
    [EOfferEventKind.SENT]: (version: number) =>
      version > 1 ? `Revised offer sent (version ${version})` : 'Offer sent',
    [EOfferEventKind.COUNTERED]: () => 'Counter-offer',
    [EOfferEventKind.KEPT]: () => 'Offer kept as it is',
    [EOfferEventKind.ACCEPTED]: () => 'Offer accepted',
    [EOfferEventKind.DECLINED]: () => 'Offer declined',
    [EOfferEventKind.WITHDRAWN]: () => 'Offer withdrawn',
    [EOfferEventKind.AMENDED]: () => 'Offer terms changed',
  } as Record<EOfferEventKind, (version: number) => string>,
  COUNTER_TITLE: 'Counter-offer from the candidate',
  COUNTER_EXPECTED: 'Expected salary',
  COUNTER_JOINING: 'Preferred joining date',
  OTHER_TERMS: 'Other terms',
  SALARY_TITLE: 'Salary (per month and per year)',
  MONTHLY: 'Monthly',
  ANNUAL: 'Yearly',
} as const;

export const CAREER_OFFER_LIMITS = {
  NOTE_MAX: 2000,
  MAX_MONTHLY: 10_000_000,
} as const;

/** The candidate's offer page. */
export const CAREER_OFFER_PAGE_TEXT = {
  BACK: 'My applications',
  EYEBROW: 'Job offer',
  VERSION: (n: number) => `Version ${n}`,
  REPLY_BY: (day: string) => `Please reply by ${day}`,
  ACCEPT: 'Accept offer',
  COUNTER: 'Ask for changes',
  DECLINE: 'Decline',
  ACCEPT_BODY: (day: string) =>
    `You agree to the terms of this offer and to join on ${day}.`,
  ACCEPT_JOINING_BODY: (day: string) =>
    `You have read the joining letter and its salary annexure, accept its terms, and will report on ${day}.`,
  SENDING: { title: 'Sending', message: 'Sending your answer…' },
  YOUR_REQUEST: 'Your request',
  TIMELINE: 'What happened',
  STATE: {
    COUNTERED:
      'You asked HR for changes. HR will send a revised offer or reply here.',
    ACCEPTED: 'You accepted this offer. HR will share the joining details.',
    DECLINED: 'You declined this offer.',
    REVISED:
      'HR sent a newer version of this offer. Open it from My applications.',
    WITHDRAWN: 'HR withdrew this offer.',
    EXPIRED: 'The reply date has passed. HR may send you a new offer.',
  },
  LOAD_ERROR: 'We could not load this offer.',
  RETRY: 'Try again',
  ERROR: 'Something went wrong. Please try again.',
} as const;

/** A changed term on the offer's timeline: "Joining date: 18 Dec 2026 → 5 Jan 2027". */
export const OFFER_CHANGE_TEXT = {
  FIELD: {
    [EOfferAmendField.DESIGNATION]: 'Designation',
    [EOfferAmendField.WORK_LOCATION]: 'Work location',
    [EOfferAmendField.JOINING_DATE]: 'Joining date',
    [EOfferAmendField.IS_PROBATION]: 'Probation',
    [EOfferAmendField.PROBATION_MONTHS]: 'Probation period',
    [EOfferAmendField.PROBATION_NOTICE_DAYS]: 'Notice during probation',
    [EOfferAmendField.NOTICE_PERIOD_DAYS]: 'Notice period',
  } as Record<EOfferAmendField, string>,
  YES: 'Yes',
  NO: 'No',
  EMPTY: 'none',
  MONTHS: (months: number) => `${months} month${months === 1 ? '' : 's'}`,
  DAYS: (days: number) => `${days} day${days === 1 ? '' : 's'}`,
  LINE: (field: string, from: string, to: string) =>
    `${field}: ${from} → ${to}`,
} as const;
