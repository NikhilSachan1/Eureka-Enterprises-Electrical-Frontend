import {
  ECandidateDocumentField,
  ECandidateDocumentType,
  ECtcPeriod,
} from '@features/recruitment-shared/types/candidate-profile.enum';
import { IOptionDropdown } from '@shared/types';
import { ICareerDocumentSection } from '../types/candidate.interface';

/** The salary step's "Salary per" choice. Saved amounts are always yearly. */
export const CAREER_CTC_PERIOD_OPTIONS: IOptionDropdown[] = [
  { label: 'Per month', value: ECtcPeriod.MONTH },
  { label: 'Per year', value: ECtcPeriod.YEAR },
];

/** Next to "Salary amounts are": what HR will see for a monthly expected CTC. */
export const CAREER_CTC_YEARLY_NOTE = (yearly: string): string =>
  `HR will see ${yearly} (12 months).`;

/** `?step=` on the profile page picks the part to open. */
export const CAREER_PROFILE_STEP_QUERY_PARAM = 'step';
/** `?job=` on the profile page: the job the candidate came from, to go back to. */
export const CAREER_PROFILE_JOB_QUERY_PARAM = 'job';

/** Same limits as the API. */
export const CAREER_PROFILE_LIMITS = {
  MIN_AGE_YEARS: 18,
  MAX_AGE_YEARS: 65,
  EARLIEST_PASSING_YEAR: 1960,
  FUTURE_PASSING_YEARS: 5,
  MAX_TOTAL_EXPERIENCE_YEARS: 50,
  TOTAL_EXPERIENCE_MAX_DIGITS: 2,
  MAX_SKILLS: 30,
  MAX_CTC: 100_000_000,
  TEXT_SHORT: 100,
  TEXT_MEDIUM: 150,
  TEXT_LONG: 255,
  RESPONSIBILITIES_MAX_LENGTH: 1000,
} as const;

/** Same lengths as add-employee. */
export const CAREER_PHONE_LENGTH = 10;
export const CAREER_PINCODE_LENGTH = 6;

/** Card lengths, for the input limits. */
export const CAREER_ID_LENGTHS = {
  AADHAR: 12,
  PAN: 10,
  PASSPORT: 8,
  /** 15 characters for most licences, 16 for some older ones. */
  DRIVING_LICENSE_MIN: 15,
  DRIVING_LICENSE_MAX: 16,
  ESIC: 10,
  UAN: 12,
  ACCOUNT_MIN: 9,
  ACCOUNT_MAX: 18,
  IFSC: 11,
} as const;

/** Shown on a locked part in the steps list. */
export const CAREER_PROFILE_LOCKED_HINT =
  'Fill in Education & experience first';

export const CAREER_PROFILE_MESSAGES = {
  LOADING: {
    SAVE: { title: 'Saving', message: 'Updating your profile…' },
    UPLOAD: { title: 'Uploading', message: 'Sending your file…' },
  },
  SUCCESS: {
    SAVED: 'Saved.',
    UPLOADED: 'File uploaded.',
    PHOTO_UPLOADED: 'Photo updated.',
    DELETED: 'File deleted.',
    PROFILE_COMPLETE: 'Your profile is complete. You can now apply to jobs.',
  },
  ERROR: {
    PHOTO_REQUIRED: 'Add a profile picture to finish this part.',
    SAME_AS_OWN_NUMBER:
      'Give the number of someone else, a family member or friend.',
    END_DATE_REQUIRED: 'Add an end date, or tick "I work here now".',
    END_BEFORE_START: 'The end date must be on or after the start date.',
    LAST_DAY_REQUIRED: 'Enter your last working day.',
    TOTAL_EXPERIENCE_MAX: (max: number) =>
      `Total experience can be at most ${max} years.`,
    TOTAL_LESS_THAN_JOB: (years: number) =>
      `Your most recent job alone is ${years} year${years === 1 ? '' : 's'}. Total experience cannot be less.`,
    SKILLS_REQUIRED: 'Add at least one skill.',
    FRESHER_REQUIRED: 'Tell us whether you are a fresher or experienced.',
    FILE_TYPE: (label: string) =>
      `This file type is not accepted for ${label}.`,
    FILE_SIZE: (label: string, mb: number) =>
      `${label} must be ${mb} MB or smaller.`,
    NUMBER_FOR_FILE: 'Enter the number, since you added this card.',
    FILES_LOAD_FAILED:
      'Some of your saved files could not be shown. They are still saved.',
  },
} as const;

/** The documents step's sections, in order. The photo is on the personal step. */
export const CAREER_DOCUMENT_SECTIONS: ICareerDocumentSection[] = [
  {
    title: 'Resume & salary proof',
    description:
      'Salary slips and bank statement are asked only of experienced candidates.',
    icon: 'pi pi-briefcase',
    cells: [
      [ECandidateDocumentField.RESUME],
      [ECandidateDocumentField.SALARY_SLIP],
      [ECandidateDocumentField.BANK_STATEMENT],
    ],
  },
  {
    title: 'Education',
    description:
      'Your highest degree, or your latest marksheet if you are still studying.',
    icon: 'pi pi-graduation-cap',
    cells: [[ECandidateDocumentField.DEGREE_CERTIFICATE]],
  },
  {
    title: 'Identity proofs',
    description:
      'Aadhaar and PAN are needed. Passport and driving licence only if you have them.',
    icon: 'pi pi-id-card',
    cells: [
      ['aadharNumber', ECandidateDocumentField.AADHAR],
      ['panNumber', ECandidateDocumentField.PAN],
      ['passportNumber', ECandidateDocumentField.PASSPORT],
      ['drivingLicenseNumber', ECandidateDocumentField.DRIVING_LICENSE],
    ],
  },
  {
    title: 'ESIC & UAN',
    description:
      'Only if you had them at a past job. Each number needs its card.',
    icon: 'pi pi-shield',
    cells: [
      ['esicNumber', ECandidateDocumentField.ESIC],
      ['uanNumber', ECandidateDocumentField.UAN],
    ],
  },
];

/** Not asked of freshers. */
export const CAREER_EXPERIENCED_ONLY_FIELDS: string[] = [
  ECandidateDocumentField.SALARY_SLIP,
  ECandidateDocumentField.BANK_STATEMENT,
];

/** The form field that holds each document type's files. */
export const CAREER_DOCUMENT_FIELDS: Partial<
  Record<ECandidateDocumentType, ECandidateDocumentField>
> = {
  [ECandidateDocumentType.RESUME]: ECandidateDocumentField.RESUME,
  [ECandidateDocumentType.SALARY_SLIP]: ECandidateDocumentField.SALARY_SLIP,
  [ECandidateDocumentType.BANK_STATEMENT]:
    ECandidateDocumentField.BANK_STATEMENT,
  [ECandidateDocumentType.DEGREE_CERTIFICATE]:
    ECandidateDocumentField.DEGREE_CERTIFICATE,
  [ECandidateDocumentType.AADHAR]: ECandidateDocumentField.AADHAR,
  [ECandidateDocumentType.PAN]: ECandidateDocumentField.PAN,
  [ECandidateDocumentType.PASSPORT]: ECandidateDocumentField.PASSPORT,
  [ECandidateDocumentType.DRIVING_LICENSE]:
    ECandidateDocumentField.DRIVING_LICENSE,
  [ECandidateDocumentType.ESIC]: ECandidateDocumentField.ESIC,
  [ECandidateDocumentType.UAN]: ECandidateDocumentField.UAN,
};

/** File extensions for the MIME types the API accepts, for the upload field. */
export const CAREER_MIME_EXTENSIONS: Record<string, string[]> = {
  'application/pdf': ['pdf'],
  'image/jpeg': ['jpg', 'jpeg'],
  'image/jpg': ['jpg'],
  'image/png': ['png'],
  'application/msword': ['doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': [
    'docx',
  ],
};

export const CAREER_BYTES_PER_MB = 1024 * 1024;
