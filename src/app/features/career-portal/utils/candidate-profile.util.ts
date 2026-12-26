import { ECtcPeriod } from '@features/recruitment-shared/types/candidate-profile.enum';
import {
  formatCtc,
  noticePeriodLabel,
} from '@features/recruitment-shared/utils/recruitment-format.util';
import { IOptionDropdown } from '@shared/types';
import { ECareerApplyStepState } from '../types/candidate-auth.enum';
import {
  CAREER_CTC_YEARLY_NOTE,
  CAREER_MIME_EXTENSIONS,
} from '../constants/career-profile.constants';
import {
  ICandidateBankFormDto,
  ICandidateDocumentRuleDto,
  ICandidateDocumentsFormDto,
  ICandidateEducationDto,
  ICandidateExperienceDto,
  ICandidateEducationEntryFormDto,
  ICandidateExperienceEntryFormDto,
  ICandidateIdentityDto,
  ICandidateIdentityFormDto,
  ICandidatePersonalFormDto,
  ICandidateProfileCompletionDto,
  ICandidateProfileDto,
  ICandidateSalaryNoticeFormDto,
} from '../types/candidate-profile.dto';
import {
  ICareerApplyStep,
  ICareerDocumentFiles,
  ICareerProfileSection,
  ICareerProfileSectionView,
} from '../types/candidate.interface';

const MONTHS_PER_YEAR = 12;
/** The profile parts with whether each is filled in; only Account before the profile loads. */
export const toProfileSectionViews = (
  sections: ICareerProfileSection[],
  completion: ICandidateProfileCompletionDto | null,
  isCareerKnown: boolean
): ICareerProfileSectionView[] =>
  sections.map((section, index) => ({
    ...section,
    isLocked: Boolean(section.needsCareerAnswer) && !isCareerKnown,
    isDone:
      completion?.sections.find(item => item.section === section.section)
        ?.isDone ?? index === 0,
  }));

export const toNoticeOptions = (days: number[]): IOptionDropdown[] =>
  days.map(day => ({ label: noticePeriodLabel(day), value: String(day) }));

const monthsBetween = (start: Date, end: Date): number =>
  Math.max(
    0,
    (end.getFullYear() - start.getFullYear()) * MONTHS_PER_YEAR +
      end.getMonth() -
      start.getMonth()
  );

/** Full years in one job, counted to today if it has no end date; e.g. 2 for 2 yrs 7 mos. */
export const jobYears = (
  startDate: Date | string,
  endDate: Date | string | null
): number =>
  Math.floor(
    monthsBetween(
      new Date(startDate),
      endDate ? new Date(endDate) : new Date()
    ) / MONTHS_PER_YEAR
  );

/** Saved ID numbers as documents form values; files are added once loaded. */
export const toDocumentsFormValues = (
  identity: ICandidateIdentityDto,
  files: ICareerDocumentFiles
): Partial<ICandidateDocumentsFormDto> => ({ ...identity, ...files });

/** The ID numbers out of the documents form, for the API. */
export const toIdentityRequest = (
  values: ICandidateDocumentsFormDto
): ICandidateIdentityFormDto => ({
  aadharNumber: values.aadharNumber ?? '',
  panNumber: values.panNumber ?? '',
  passportNumber: values.passportNumber,
  drivingLicenseNumber: values.drivingLicenseNumber,
  esicNumber: values.esicNumber,
  uanNumber: values.uanNumber,
});

/** Saved bank account as form values. */
export const toBankFormValues = (
  bank: ICandidateProfileDto['bank']
): Partial<ICandidateBankFormDto> => ({
  bankName: bank.bankName ?? undefined,
  accountNumber: bank.accountNumber ?? undefined,
  ifscCode: bank.ifscCode ?? undefined,
  accountHolderName: bank.accountHolderName ?? undefined,
});

/** The parts needed to apply; optional ones are left out. */
export const toRequiredSections = (
  sections: ICareerProfileSectionView[]
): ICareerProfileSectionView[] =>
  sections.filter(section => !section.isOptional);

/** Upload field extensions for a rule's MIME types. */
export const toFileExtensions = (mimeTypes: string[]): string[] => [
  ...new Set(mimeTypes.flatMap(type => CAREER_MIME_EXTENSIONS[type] ?? [])),
];

/** Mirrors the API's check, so a wrong file is refused before it is sent. */
export const fileProblem = (
  file: File,
  rule: ICandidateDocumentRuleDto
): 'type' | 'size' | null => {
  if (!rule.mimeTypes.includes(file.type)) {
    return 'type';
  }
  return file.size > rule.maxSizeBytes ? 'size' : null;
};

/** Saved personal details as form values. */
export const toPersonalFormValues = (
  personal: ICandidateProfileDto['personal']
): Partial<ICandidatePersonalFormDto> => ({
  fatherName: personal.fatherName ?? undefined,
  dateOfBirth: personal.dateOfBirth
    ? new Date(personal.dateOfBirth)
    : undefined,
  gender: personal.gender ?? undefined,
  bloodGroup: personal.bloodGroup ?? undefined,
  emergencyContactNumber: personal.emergencyContactNumber ?? undefined,
  houseNumber: personal.houseNumber ?? undefined,
  streetName: personal.streetName ?? undefined,
  landmark: personal.landmark,
  state: personal.state ?? undefined,
  city: personal.city ?? undefined,
  pincode: personal.pincode ?? undefined,
});

/** State options from the geography map, A to Z. */
export const toStateOptions = (
  locations: Record<string, string[]>
): IOptionDropdown[] =>
  Object.keys(locations)
    .sort()
    .map(state => ({ label: state, value: state }));

export const toCityOptions = (
  locations: Record<string, string[]>,
  state: string | null | undefined
): IOptionDropdown[] =>
  [...new Set(state ? (locations[state] ?? []) : [])]
    .sort()
    .map(city => ({ label: city, value: city }));

/** The saved degree as form values; older entries may have no branch yet. */
export const toEducationFormValues = (
  entry: ICandidateEducationDto | undefined
): Partial<ICandidateEducationEntryFormDto> => ({
  ...entry,
  branch: entry?.branch ?? undefined,
});

/** The recent job and the saved total as experience form values. */
export const toExperienceFormValues = (
  entry: ICandidateExperienceDto | undefined,
  totalExperienceYears: number | null
): Partial<ICandidateExperienceEntryFormDto> => ({
  ...(entry && {
    ...entry,
    startDate: new Date(entry.startDate),
    endDate: entry.endDate ? new Date(entry.endDate) : null,
  }),
  isCurrent: entry?.isCurrent ?? false,
  totalExperienceYears:
    totalExperienceYears === null ? null : String(totalExperienceYears),
});

/** "HR will see ₹1,80,000 / year (12 months)." for a monthly expected CTC; else empty. */
export const toYearlyCtcNote = (
  period: ECtcPeriod | null,
  amount: number | null
): string =>
  period === ECtcPeriod.MONTH && amount
    ? CAREER_CTC_YEARLY_NOTE(formatCtc(amount * MONTHS_PER_YEAR))
    : '';

/**
 * Saved salary and notice as form values; the notice select holds strings.
 * Saved amounts are yearly; a first fill starts on per month, how most candidates think of pay.
 */
export const toSalaryFormValues = (
  salary: ICandidateProfileDto['salaryNotice']
): Partial<ICandidateSalaryNoticeFormDto> => ({
  ctcPeriod: salary.expectedCtc === null ? ECtcPeriod.MONTH : ECtcPeriod.YEAR,
  currentCtc: salary.currentCtc,
  expectedCtc: salary.expectedCtc ?? undefined,
  noticePeriodDays:
    salary.noticePeriodDays === null
      ? undefined
      : String(salary.noticePeriodDays),
  isServingNotice: salary.isServingNotice,
  lastWorkingDay: salary.lastWorkingDay
    ? new Date(salary.lastWorkingDay)
    : null,
});

/** The apply page's steps: the profile is current until it is complete. */
export const toApplySteps = (
  steps: ICareerApplyStep[],
  isProfileComplete: boolean,
  hasApplied: boolean
): ICareerApplyStep[] =>
  steps.map((step, index) => {
    let current = 1;
    if (hasApplied) {
      current = steps.length;
    } else if (isProfileComplete) {
      current = 2;
    }
    let state = ECareerApplyStepState.UPCOMING;
    if (index < current) {
      state = ECareerApplyStepState.DONE;
    } else if (index === current) {
      state = ECareerApplyStepState.CURRENT;
    }
    return { ...step, state };
  });
