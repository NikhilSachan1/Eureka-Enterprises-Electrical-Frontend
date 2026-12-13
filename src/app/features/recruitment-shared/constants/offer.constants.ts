import { EOfferStatus, EOfferAmendField } from '../types/candidate-offer.enum';
import { IOfferStatusMeta } from '../types/career-offer.interface';

/** The offer status chip. */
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
  /** One line per change asked for. */
  COUNTER_ASK: {
    SALARY: (perMonth: string) => `Salary: ${perMonth}`,
    JOINING: (day: string) => `Joining date: ${day}`,
    NOTICE: (days: number) =>
      `Notice period: ${days} day${days === 1 ? '' : 's'}`,
  },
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
