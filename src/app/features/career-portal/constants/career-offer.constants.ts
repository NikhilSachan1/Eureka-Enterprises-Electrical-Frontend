import {
  EOfferEventKind,
  EOfferStatus,
  EOfferAmendField,
  ECareerOfferResponse,
} from '../types/candidate-offer.enum';
import { IOfferStatusMeta } from '../types/career-offer.interface';
import { ICareerOfferResponseButton } from '../types/candidate.interface';

export const OFFER_STATUS_META: Record<EOfferStatus, IOfferStatusMeta> = {
  [EOfferStatus.SENT]: {
    label: 'Awaiting reply',
    tone: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  [EOfferStatus.COUNTERED]: {
    label: 'Changes asked',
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
    [EOfferEventKind.COUNTERED]: () => 'Changes asked for',
    [EOfferEventKind.KEPT]: () => 'Offer kept as it is',
    [EOfferEventKind.ACCEPTED]: () => 'Offer accepted',
    [EOfferEventKind.DECLINED]: () => 'Offer declined',
    [EOfferEventKind.WITHDRAWN]: () => 'Offer withdrawn',
    [EOfferEventKind.AMENDED]: () => 'Offer terms changed',
  } as Record<EOfferEventKind, (version: number) => string>,
  COUNTER_TITLE: 'Changes the candidate asked for',
  /** One line per change asked for. */
  COUNTER_ASK: {
    SALARY: (perMonth: string) => `Salary: ${perMonth}`,
    JOINING: (day: string) => `Joining date: ${day}`,
    NOTICE: (days: number) =>
      `Notice period: ${days} day${days === 1 ? '' : 's'}`,
  },
  OTHER_TERMS: 'Other terms',
  SALARY_TITLE: 'Salary (per month and per year)',
  MONTHLY: 'Monthly',
  ANNUAL: 'Yearly',
} as const;

export const CAREER_OFFER_LIMITS = {
  NOTE_MAX: 2000,
  MAX_MONTHLY: 10_000_000,
  MAX_NOTICE_DAYS: 180,
} as const;

/** The offer's terms as the candidate reads them. */
/** The salary breakup drawer on My applications. */
export const CAREER_OFFER_BREAKUP_TEXT = {
  HEADER: 'Salary breakup',
  SUBTITLE: (designation: string, version: number) =>
    version > 1 ? `${designation} · version ${version}` : designation,
} as const;

/** The answer buttons in the "what now" box. */
export const CAREER_OFFER_RESPONSE_BUTTONS: Record<
  ECareerOfferResponse,
  ICareerOfferResponseButton
> = {
  [ECareerOfferResponse.ACCEPT]: {
    label: 'Accept offer',
    icon: 'pi pi-check',
    className: 'bg-green-600 text-white hover:bg-green-700',
  },
  [ECareerOfferResponse.COUNTER]: {
    label: 'Ask for changes',
    icon: 'pi pi-comments',
    className: 'border border-border bg-white text-content hover:bg-surface-50',
  },
  [ECareerOfferResponse.DECLINE]: {
    label: 'Decline',
    icon: 'pi pi-times',
    className: 'border border-red-200 bg-white text-red-600 hover:bg-red-50',
  },
  [ECareerOfferResponse.ACCEPT_JOINING]: {
    label: 'Accept appointment letter',
    icon: 'pi pi-check',
    className: 'bg-green-600 text-white hover:bg-green-700',
  },
};

/** The answer popups and the letters, on My applications. */
export const CAREER_OFFER_PAGE_TEXT = {
  ACCEPT_BODY: (day: string) =>
    `You agree to the terms of this offer letter and to join on ${day}.`,
  ACCEPT_JOINING_BODY: (day: string) =>
    `You have read the appointment letter and its annexures, accept its terms, and joined on ${day}.`,
  LOADING_LETTER: { title: 'Opening', message: 'Preparing your offer letter…' },
  LETTER_ERROR: 'We could not open the offer letter. Please try again.',
  /** The letter's name in the gallery. */
  LETTER_FILE: (version: number) => `Offer letter v${version}.pdf`,
  POLICY_CHECK:
    'I have read the company policies (Annexure B of the letter) and agree to follow them.',
  POLICY_LINK: 'Read the company policy',
  POLICY_REQUIRED:
    'Please tick the box to confirm you have read the company policies.',
  SENDING: { title: 'Sending', message: 'Sending your answer…' },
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
