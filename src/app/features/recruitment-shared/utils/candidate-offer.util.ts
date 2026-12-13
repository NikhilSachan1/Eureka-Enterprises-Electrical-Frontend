import { OFFER_CHANGE_TEXT, OFFER_TEXT } from '../constants/offer.constants';
import { IOfferEventDto, IOfferTermsDto } from '../types/candidate-offer.dto';
import { EOfferAmendField } from '../types/candidate-offer.enum';
import { IOfferSalaryLine, IOfferView } from '../types/career-offer.interface';

const MONTHS_PER_YEAR = 12;
const TEXT = OFFER_TEXT;

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const dayLabel = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const dateTimeLabel = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

export const formatMoney = (amount: number): string => money.format(amount);

/** "2027-01-05" → "5 Jan 2027", read as a calendar day (no time zone shift). */
export const formatOfferDay = (day: string): string => {
  const [year, month, date] = day.slice(0, 10).split('-').map(Number);
  return dayLabel.format(new Date(year, month - 1, date));
};

export const formatOfferDateTime = (at: string): string =>
  dateTimeLabel.format(new Date(at));

/** What the candidate asked to change, one line each; empty when only the message says it. */
export const toCounterAsks = (
  counter: NonNullable<IOfferTermsDto['counter']>
): string[] => [
  ...(counter.expectedGross === null
    ? []
    : [
        TEXT.COUNTER_ASK.SALARY(
          TEXT.PER_MONTH(formatMoney(counter.expectedGross))
        ),
      ]),
  ...(counter.joiningDate
    ? [TEXT.COUNTER_ASK.JOINING(formatOfferDay(counter.joiningDate))]
    : []),
  ...(counter.noticePeriodDays === null ||
  counter.noticePeriodDays === undefined
    ? []
    : [TEXT.COUNTER_ASK.NOTICE(counter.noticePeriodDays)]),
];

const line = (label: string, monthly: number): IOfferSalaryLine => ({
  label,
  monthly: formatMoney(monthly),
  annual: formatMoney(monthly * MONTHS_PER_YEAR),
});

/** Rows with an amount only: no "₹0" lines. */
const lines = (rows: [string, number][]): IOfferSalaryLine[] =>
  rows
    .filter(([, amount]) => amount > 0)
    .map(([label, amount]) => line(label, amount));

/** One changed term in words: "Joining date: 18 Dec 2026 → 5 Jan 2027". */
const changeValue = (
  field: EOfferAmendField,
  value: string | number | boolean | null
): string => {
  const words = OFFER_CHANGE_TEXT;
  if (value === null || value === '') {
    return words.EMPTY;
  }
  switch (field) {
    case EOfferAmendField.JOINING_DATE:
      return formatOfferDay(String(value));
    case EOfferAmendField.IS_PROBATION:
      return value ? words.YES : words.NO;
    case EOfferAmendField.PROBATION_MONTHS:
      return words.MONTHS(Number(value));
    case EOfferAmendField.PROBATION_NOTICE_DAYS:
    case EOfferAmendField.NOTICE_PERIOD_DAYS:
      return words.DAYS(Number(value));
    default:
      return String(value);
  }
};

/** What HR changed on an accepted offer, one line per term. */
export const toOfferChangeLines = (
  changes: IOfferEventDto['changes'] = []
): string[] =>
  changes.map(change =>
    OFFER_CHANGE_TEXT.LINE(
      OFFER_CHANGE_TEXT.FIELD[change.field],
      changeValue(change.field, change.from),
      changeValue(change.field, change.to)
    )
  );

/** One offer version for the salary drawer and HR's dialogs: salary rows and the candidate's ask. */
export const toOfferView = (offer: IOfferTermsDto): IOfferView => {
  const { salary } = offer;
  return {
    id: offer.id,
    version: offer.version,
    designation: offer.designation,
    earnings: lines([
      [TEXT.SALARY.BASIC, salary.basicSalary],
      [TEXT.SALARY.HRA, salary.hra],
      [TEXT.SALARY.CONVEYANCE, salary.conveyanceAllowance],
      [TEXT.SALARY.MEDICAL, salary.medicalAllowance],
      [TEXT.SALARY.SPECIAL, salary.specialAllowance],
    ]),
    gross: line(TEXT.SALARY.GROSS, salary.grossSalary),
    deductions: lines([
      [TEXT.SALARY.EMPLOYEE_PF, salary.employeePf],
      [TEXT.SALARY.EMPLOYEE_ESIC, salary.employeeEsic],
    ]),
    takeHome: line(TEXT.SALARY.TAKE_HOME, salary.netSalary),
    employer: lines([
      [TEXT.SALARY.EMPLOYER_PF, salary.employerPf],
      [TEXT.SALARY.EMPLOYER_ESIC, salary.employerEsic],
    ]),
    ctc: line(TEXT.SALARY.CTC, salary.ctc),
    ctcHeadline: TEXT.CTC_HEADLINE(formatMoney(salary.annualCtc)),
    counter: offer.counter
      ? {
          asks: toCounterAsks(offer.counter),
          message: offer.counter.message,
          at: formatOfferDateTime(offer.counter.at),
        }
      : null,
  };
};
