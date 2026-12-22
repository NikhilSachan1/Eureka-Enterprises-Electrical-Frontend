import { transformDateFormat } from '@shared/utility';
import {
  formatMoney,
  formatOfferDay,
  toOfferView,
} from '@features/recruitment-shared/utils/candidate-offer.util';
import { EOfferStatus } from '@features/recruitment-shared/types/candidate-offer.enum';
import { toOfferCardBody } from '@features/recruitment-shared/utils/offer-card.util';
import {
  ERecruitmentViewer,
  EJobApplicationStageTone,
} from '@features/recruitment-shared/types/recruitment-card.enum';
import { IRecruitmentCardContext } from '@features/recruitment-shared/types/recruitment-card.interface';
import {
  JOB_APPLICATION_OFFER_STAGE_TONE,
  JOB_APPLICATION_OFFER_STATUS_LABEL,
} from '../constants/job-application-stage.constants';
import { deriveGrossFromEarnings } from '@features/payroll-management/shared/utils/salary-calculation.util';
import {
  JOB_APPLICATION_OFFER_DEFAULTS,
  JOB_APPLICATION_OFFER_PAGE_TEXT,
} from '../constants/job-application-offer.constants';
import { OFFER_EXPIRED_META } from '@features/recruitment-shared/constants/offer.constants';
import {
  IJobApplicationAmendOfferRequestDto,
  IJobApplicationOfferDto,
  IJobApplicationSendOfferRequestDto,
} from '../types/job-application-offer.dto';
import {
  IAmendOfferForm,
  IJobApplicationOfferSummaryItem,
  IJobApplicationOfferView,
  INoticePolicy,
  ISendOfferForm,
} from '../types/job-application-offer.interface';

const DEFAULTS = JOB_APPLICATION_OFFER_DEFAULTS;

/** HR reads offer cards; the events already carry the candidate's name. */
const HR_CARD: IRecruitmentCardContext = {
  viewer: ERecruitmentViewer.HR,
  candidateName: '',
};

/** Still waiting on someone: the candidate (sent) or HR (counter-offer). */
const OPEN_STATUSES: EOfferStatus[] = [
  EOfferStatus.SENT,
  EOfferStatus.COUNTERED,
];

/** One version for HR; the version before it shows how the gross moved. */
export const toJobApplicationOfferView = (
  offer: IJobApplicationOfferDto,
  previous: IJobApplicationOfferDto | null = null
): IJobApplicationOfferView => {
  const view = toOfferView(offer);
  return {
    ...view,
    ...toOfferCardBody(offer, offer.events, HR_CARD, previous),
    statusLabel: offer.isExpired
      ? OFFER_EXPIRED_META.label
      : JOB_APPLICATION_OFFER_STATUS_LABEL[offer.status],
    statusTone:
      offer.isExpired && offer.status === EOfferStatus.SENT
        ? EJobApplicationStageTone.ACTION
        : JOB_APPLICATION_OFFER_STAGE_TONE[offer.status],
    canRevise: offer.canRevise,
    canWithdraw: offer.canWithdraw,
    canKeep: offer.canKeep,
    canAmend: offer.canAmend,
  };
};

/** A new offer cannot go out while one is open or after one was accepted. */
export const hasOpenOrAcceptedOffer = (
  offers: IJobApplicationOfferDto[]
): boolean =>
  offers.some(
    offer =>
      OPEN_STATUSES.includes(offer.status) ||
      offer.status === EOfferStatus.ACCEPTED
  );

/** Today at midnight, local time. */
export const startOfToday = (): Date => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

export const addDays = (day: Date, days: number): Date => {
  const next = new Date(day);
  next.setDate(next.getDate() + days);
  return next;
};

/** "2027-01-05" → that calendar day at local midnight. */
const toLocalDay = (day: string): Date => {
  const [year, month, date] = day.slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, date);
};

/** A stored day that is still today or later; otherwise null. */
const futureDay = (day: string): Date | null => {
  const value = toLocalDay(day);
  return value.getTime() >= startOfToday().getTime() ? value : null;
};

/** A new offer: the job's title and place, default dates and terms, no salary yet. */
export const newOfferFormValues = (
  designation: string | null,
  workLocation: string | null,
  policy: INoticePolicy | null
): Partial<ISendOfferForm> => ({
  designation,
  workLocation,
  joiningDate: null,
  validUntil: addDays(startOfToday(), DEFAULTS.VALID_DAYS),
  isProbation: true,
  probationMonths: policy?.probationMonths ?? null,
  probationNoticeDays: policy?.probationNoticeDays ?? null,
  noticePeriodDays: policy?.noticeDays ?? null,
  pfApplicable: true,
  note: null,
});

/** A revision starts from the version being replaced; dates already gone are cleared. */
export const reviseOfferFormValues = (
  offer: IJobApplicationOfferDto,
  policy: INoticePolicy | null
): Partial<ISendOfferForm> => {
  const { salary } = offer;
  return {
    designation: offer.designationCode ?? offer.designation,
    workLocation: offer.workLocation,
    joiningDate: futureDay(offer.joiningDate),
    validUntil:
      futureDay(offer.validUntil) ??
      addDays(startOfToday(), DEFAULTS.VALID_DAYS),
    isProbation: offer.isProbation,
    probationMonths: offer.probationMonths ?? policy?.probationMonths ?? null,
    probationNoticeDays:
      offer.probationNoticeDays ?? policy?.probationNoticeDays ?? null,
    noticePeriodDays: offer.noticePeriodDays,
    grossSalary: deriveGrossFromEarnings(
      salary.basicSalary,
      salary.hra,
      salary.specialAllowance
    ),
    basicSalary: salary.basicSalary,
    hra: salary.hra,
    specialAllowance: salary.specialAllowance,
    pfApplicable: salary.pfApplicable,
    note: null,
  };
};

/** The change-terms dialog starts from the accepted offer as it stands. */
export const amendOfferFormValues = (
  offer: IJobApplicationOfferDto,
  policy: INoticePolicy | null
): Partial<IAmendOfferForm> => ({
  designation: offer.designationCode ?? offer.designation,
  workLocation: offer.workLocation,
  joiningDate: futureDay(offer.joiningDate),
  isProbation: offer.isProbation,
  probationMonths: offer.probationMonths ?? policy?.probationMonths ?? null,
  probationNoticeDays:
    offer.probationNoticeDays ?? policy?.probationNoticeDays ?? null,
  noticePeriodDays: offer.noticePeriodDays,
  reason: null,
});

/** The change-terms form as the API takes it; probation figures only when there is a probation. */
export const toAmendOfferRequest = (
  form: IAmendOfferForm
): IJobApplicationAmendOfferRequestDto => {
  const isProbation = form.isProbation === true;
  return {
    designation: form.designation ?? '',
    workLocation: form.workLocation,
    joiningDate: form.joiningDate ? transformDateFormat(form.joiningDate) : '',
    isProbation,
    ...(isProbation
      ? {
          probationMonths: Number(form.probationMonths),
          ...(form.probationNoticeDays === null
            ? {}
            : { probationNoticeDays: Number(form.probationNoticeDays) }),
        }
      : {}),
    noticePeriodDays: Number(form.noticePeriodDays ?? 0),
    reason: form.reason?.trim() ?? '',
  };
};

/** The form as the API takes it; probation figures only when there is a probation. */
export const toSendOfferRequest = (
  form: ISendOfferForm
): IJobApplicationSendOfferRequestDto => {
  const isProbation = form.isProbation === true;
  return {
    designation: form.designation ?? '',
    workLocation: form.workLocation,
    joiningDate: form.joiningDate ? transformDateFormat(form.joiningDate) : '',
    validUntil: form.validUntil ? transformDateFormat(form.validUntil) : '',
    isProbation,
    ...(isProbation
      ? {
          probationMonths: Number(form.probationMonths),
          ...(form.probationNoticeDays === null
            ? {}
            : { probationNoticeDays: Number(form.probationNoticeDays) }),
        }
      : {}),
    noticePeriodDays: Number(form.noticePeriodDays ?? 0),
    basicSalary: Number(form.basicSalary ?? 0),
    hra: Number(form.hra ?? 0),
    specialAllowance: Number(form.specialAllowance ?? 0),
    pfApplicable: form.pfApplicable !== false,
    note: form.note,
  };
};

/** The form's starting values, split by the step each field sits on. */
export const toOfferStepValues = (
  values: Partial<ISendOfferForm>,
  steps: Record<string, object>
): Record<string, Partial<ISendOfferForm>> =>
  Object.fromEntries(
    Object.entries(steps).map(([step, fields]) => [
      step,
      Object.fromEntries(
        Object.keys(fields)
          .filter(key => key in values)
          .map(key => [key, values[key]])
      ) as Partial<ISendOfferForm>,
    ])
  );

/** The last step's summary of what the candidate will get. */
export const toOfferSummary = (
  form: Partial<ISendOfferForm>,
  designationLabel: string | null
): IJobApplicationOfferSummaryItem[] => {
  const { SUMMARY, SUMMARY_VALUE } = JOB_APPLICATION_OFFER_PAGE_TEXT;
  const day = (value: Date | null | undefined): string =>
    value ? formatOfferDay(transformDateFormat(value)) : SUMMARY_VALUE.EMPTY;
  const count = (
    value: number | null | undefined,
    unit: (n: number) => string
  ): string =>
    value === null || value === undefined
      ? SUMMARY_VALUE.EMPTY
      : unit(Number(value));
  return [
    {
      label: SUMMARY.DESIGNATION,
      value: designationLabel ?? SUMMARY_VALUE.EMPTY,
    },
    {
      label: SUMMARY.LOCATION,
      value: form.workLocation?.trim()
        ? form.workLocation.trim()
        : SUMMARY_VALUE.EMPTY,
    },
    { label: SUMMARY.JOINING, value: day(form.joiningDate) },
    { label: SUMMARY.REPLY_BY, value: day(form.validUntil) },
    {
      label: SUMMARY.GROSS,
      value: form.grossSalary
        ? formatMoney(Number(form.grossSalary))
        : SUMMARY_VALUE.EMPTY,
    },
    {
      label: SUMMARY.PROBATION,
      value: form.isProbation
        ? count(form.probationMonths, SUMMARY_VALUE.MONTHS)
        : SUMMARY_VALUE.NO_PROBATION,
    },
    {
      label: SUMMARY.NOTICE,
      value: count(form.noticePeriodDays, SUMMARY_VALUE.DAYS),
    },
  ];
};
