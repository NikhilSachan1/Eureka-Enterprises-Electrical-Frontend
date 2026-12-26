import * as z from 'zod';
import { dateField, fileField, uuidField } from '@shared/schemas';
import { transformDateFormat } from '@shared/utility';
import {
  ECandidateDocumentField,
  ECandidateDocumentGroup,
  ECandidateDocumentType,
  ECandidateIdNumberField,
  ECandidateProfileSection,
  ECtcPeriod,
} from '../types/candidate-profile.enum';

const MONTHS_PER_YEAR = 12;

/** Postgres decimals can arrive as strings. */
const decimalField = z.union([z.number(), z.string()]).transform(Number);
const optionalText = z.string().nullable().optional();
const textOrNull = (value?: string | null): string | null =>
  value?.trim() ? value.trim() : null;

// ---------- Responses ----------

export const CandidateEducationSchema = z.object({
  degree: z.string(),
  branch: z.string().nullable(),
  institution: z.string(),
  passingYear: z.number().int(),
  scorePercent: decimalField,
});

export const CandidateExperienceSchema = z.object({
  company: z.string(),
  designation: z.string(),
  startDate: z.string(),
  endDate: z.string().nullable(),
  isCurrent: z.boolean(),
  responsibilities: z.string().nullable(),
});

export const CandidateDocumentSchema = z.looseObject({
  id: uuidField,
  type: z.enum(ECandidateDocumentType),
  fileName: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number(),
  uploadedAt: z.string(),
});

export const CandidateProfileCompletionSchema = z.object({
  sections: z.array(
    z.object({
      section: z.enum(ECandidateProfileSection),
      isDone: z.boolean(),
      isOptional: z.boolean(),
    })
  ),
  percent: z.number(),
  isComplete: z.boolean(),
});

export const CandidateIdentitySchema = z.object({
  aadharNumber: z.string().nullable(),
  panNumber: z.string().nullable(),
  passportNumber: z.string().nullable(),
  drivingLicenseNumber: z.string().nullable(),
  esicNumber: z.string().nullable(),
  uanNumber: z.string().nullable(),
});

export const CandidateBankSchema = z.object({
  bankName: z.string().nullable(),
  accountNumber: z.string().nullable(),
  ifscCode: z.string().nullable(),
  accountHolderName: z.string().nullable(),
});

export const CandidateProfileResponseSchema = z.looseObject({
  personal: z.object({
    fatherName: z.string().nullable(),
    dateOfBirth: z.string().nullable(),
    gender: z.string().nullable(),
    bloodGroup: z.string().nullable(),
    emergencyContactNumber: z.string().nullable(),
    houseNumber: z.string().nullable(),
    streetName: z.string().nullable(),
    landmark: z.string().nullable(),
    city: z.string().nullable(),
    state: z.string().nullable(),
    pincode: z.string().nullable(),
  }),
  educationExperience: z.object({
    isFresher: z.boolean().nullable(),
    education: z.array(CandidateEducationSchema),
    experience: z.array(CandidateExperienceSchema),
    totalExperienceYears: z.number().int().nullable(),
    skills: z.array(z.string()),
  }),
  salaryNotice: z.object({
    currentCtc: decimalField.nullable(),
    expectedCtc: decimalField.nullable(),
    noticePeriodDays: z.number().nullable(),
    isServingNotice: z.boolean(),
    lastWorkingDay: z.string().nullable(),
  }),
  identity: CandidateIdentitySchema,
  bank: CandidateBankSchema,
  documents: z.array(CandidateDocumentSchema),
  completion: CandidateProfileCompletionSchema,
});

export const CandidateDocumentRuleSchema = z.object({
  type: z.enum(ECandidateDocumentType),
  label: z.string(),
  hint: z.string(),
  maxFiles: z.number().int(),
  mimeTypes: z.array(z.string()),
  maxSizeBytes: z.number(),
  isForFreshers: z.boolean(),
  section: z.enum(ECandidateProfileSection),
  group: z.enum(ECandidateDocumentGroup),
  isRequired: z.boolean(),
  numberField: z.enum(ECandidateIdNumberField).nullable(),
});

const ConfigOptionSchema = z.object({ label: z.string(), value: z.string() });

export const CandidateProfileOptionsResponseSchema = z.looseObject({
  degrees: z.array(ConfigOptionSchema),
  branches: z.array(ConfigOptionSchema),
  banks: z.array(ConfigOptionSchema),
  genders: z.array(ConfigOptionSchema),
  bloodGroups: z.array(ConfigOptionSchema),
  /** State to its cities. */
  locations: z.record(z.string(), z.array(z.string())),
  noticePeriodDays: z.array(z.number()),
  documentRules: z.array(CandidateDocumentRuleSchema),
});

export const CandidateDocumentUrlResponseSchema = z.looseObject({
  url: z.string(),
});

// ---------- Requests (form values in, API body out) ----------

export const CandidatePersonalRequestSchema = z
  .object({
    fatherName: z.string().trim().min(1),
    dateOfBirth: dateField,
    gender: z.string().min(1),
    bloodGroup: z.string().min(1),
    emergencyContactNumber: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/),
    houseNumber: z.string().trim().min(1),
    streetName: z.string().trim().min(1),
    landmark: optionalText,
    state: z.string().min(1),
    city: z.string().trim().min(1),
    pincode: z
      .string()
      .trim()
      .regex(/^[1-9]\d{5}$/),
  })
  .transform(data => ({
    ...data,
    dateOfBirth: transformDateFormat(data.dateOfBirth),
    landmark: textOrNull(data.landmark),
  }));

/** One degree, as typed into the education form. */
export const CandidateEducationEntryFormSchema = z.object({
  degree: z.string().min(1),
  branch: z.string().min(1),
  institution: z.string().trim().min(1),
  passingYear: z.number().int(),
  scorePercent: z.number().min(0).max(100),
});

/** One job, as typed into the experience form. */
export const CandidateExperienceEntryFormSchema = z
  .object({
    company: z.string().trim().min(1),
    designation: z.string().trim().min(1),
    startDate: dateField,
    endDate: dateField.nullable().optional(),
    isCurrent: z.boolean().nullable().optional(),
    responsibilities: optionalText,
    /** Read on its own by the step; not part of the job entry. */
    totalExperienceYears: z.string().nullable().optional(),
  })
  .transform(
    (data): z.infer<typeof CandidateExperienceSchema> => ({
      company: data.company,
      designation: data.designation,
      startDate: transformDateFormat(data.startDate),
      endDate:
        data.isCurrent || !data.endDate
          ? null
          : transformDateFormat(data.endDate),
      isCurrent: data.isCurrent ?? false,
      responsibilities: textOrNull(data.responsibilities),
    })
  );

export const CandidateSkillsFormSchema = z.object({
  skills: z.array(z.string()).nullable().optional(),
});

export const CandidateEducationExperienceRequestSchema = z.object({
  isFresher: z.boolean(),
  education: z.array(CandidateEducationSchema).length(1),
  experience: z.array(CandidateExperienceSchema).max(1),
  totalExperienceYears: z.number().int().min(0).nullable(),
  skills: z.array(z.string().trim().min(1)).min(1),
});

/** Monthly amounts go to the API as yearly ones. */
const toYearlyCtc = (amount: number, period?: ECtcPeriod | null): number =>
  period === ECtcPeriod.MONTH ? amount * MONTHS_PER_YEAR : amount;

export const CandidateSalaryNoticeRequestSchema = z
  .object({
    ctcPeriod: z.enum(ECtcPeriod).nullable().optional(),
    currentCtc: z.number().min(0).nullable().optional(),
    expectedCtc: z.number().min(0),
    noticePeriodDays: z.coerce.number().int().min(0),
    isServingNotice: z.boolean().nullable().optional(),
    lastWorkingDay: dateField.nullable().optional(),
  })
  .transform(data => ({
    currentCtc:
      data.currentCtc === null || data.currentCtc === undefined
        ? null
        : toYearlyCtc(data.currentCtc, data.ctcPeriod),
    expectedCtc: toYearlyCtc(data.expectedCtc, data.ctcPeriod),
    noticePeriodDays: data.noticePeriodDays,
    isServingNotice: data.isServingNotice ?? false,
    lastWorkingDay:
      data.isServingNotice && data.lastWorkingDay
        ? transformDateFormat(data.lastWorkingDay)
        : null,
  }));

/**
 * Card numbers without spaces, in capitals; blank optional ones are null. The form checks
 * lengths like add-employee; the API checks the exact format and says what is wrong.
 */
const compactUpper = (value?: string | null): string | null =>
  textOrNull(value?.replace(/\s+/g, '').toUpperCase());
const cardNumber = z
  .string()
  .transform(value => value.replace(/\s+/g, '').toUpperCase());
const optionalCardNumber = z
  .string()
  .nullable()
  .optional()
  .transform(compactUpper);

export const CandidateIdentityRequestSchema = z.object({
  aadharNumber: cardNumber,
  panNumber: cardNumber,
  passportNumber: optionalCardNumber,
  drivingLicenseNumber: optionalCardNumber,
  esicNumber: optionalCardNumber,
  uanNumber: optionalCardNumber,
});

/** The salary account; all four together. */
export const CandidateBankRequestSchema = z.object({
  bankName: z.string().min(1),
  accountNumber: cardNumber,
  ifscCode: cardNumber,
  accountHolderName: z.string().trim().min(1),
});

export const CandidateDocumentUploadRequestSchema = z.object({
  type: z.enum(ECandidateDocumentType),
  file: fileField,
});

const formText = z.string().nullable().optional();
const formFiles = z.array(fileField).nullable().optional();

/** The documents step: ID numbers and every file, in one form. */
export const CandidateDocumentsFormSchema = z.object({
  aadharNumber: formText,
  panNumber: formText,
  passportNumber: formText,
  drivingLicenseNumber: formText,
  esicNumber: formText,
  uanNumber: formText,
  [ECandidateDocumentField.RESUME]: formFiles,
  [ECandidateDocumentField.SALARY_SLIP]: formFiles,
  [ECandidateDocumentField.BANK_STATEMENT]: formFiles,
  [ECandidateDocumentField.DEGREE_CERTIFICATE]: formFiles,
  [ECandidateDocumentField.AADHAR]: formFiles,
  [ECandidateDocumentField.PAN]: formFiles,
  [ECandidateDocumentField.PASSPORT]: formFiles,
  [ECandidateDocumentField.DRIVING_LICENSE]: formFiles,
  [ECandidateDocumentField.ESIC]: formFiles,
  [ECandidateDocumentField.UAN]: formFiles,
});
