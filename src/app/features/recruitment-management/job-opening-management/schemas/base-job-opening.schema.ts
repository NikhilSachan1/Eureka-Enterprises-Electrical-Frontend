import * as z from 'zod';
import { dateField, uuidField } from '@shared/schemas';
import {
  EJobEmploymentType,
  EJobOpeningStatus,
} from '../types/job-opening.enum';

/** Postgres decimals arrive as strings; accept both and hand numbers to the UI. */
const decimalField = z.union([z.number(), z.string()]).transform(Number);

export const JobOpeningBaseSchema = z.looseObject({
  id: uuidField,
  title: z.string().min(1),
  designation: z.string().nullable(),
  location: z.string().min(1),
  employmentType: z.enum(EJobEmploymentType),
  experienceMinYears: decimalField,
  experienceMaxYears: decimalField.nullable(),
  salaryMin: decimalField.nullable(),
  salaryMax: decimalField.nullable(),
  showSalary: z.boolean(),
  openings: z.number().int(),
  qualifications: z.array(z.string()),
  skills: z.array(z.string()),
  description: z.string(),
  responsibilities: z.string().nullable(),
  requirements: z.string().nullable(),
  applicationDeadline: z.string().nullable(),
  status: z.enum(EJobOpeningStatus),
  publishedAt: z.string().nullable(),
  closedAt: z.string().nullable(),
});

const optionalText = z.string().nullable().optional();
const optionalNumber = z.number().min(0).nullable().optional();

export const JobOpeningUpsertShapeSchema = z
  .object({
    title: z.string().trim().min(1),
    designation: optionalText,
    location: z.string().trim().min(1),
    employmentType: z.enum(EJobEmploymentType),
    experienceMinYears: optionalNumber,
    experienceMaxYears: optionalNumber,
    salaryMin: optionalNumber,
    salaryMax: optionalNumber,
    showSalary: z.boolean().nullable().optional(),
    openings: z.number().int().min(1).nullable().optional(),
    qualifications: z.array(z.string()).nullable().optional(),
    skills: z.array(z.string()).nullable().optional(),
    applicationDeadline: dateField.nullable().optional(),
    description: z.string().trim().min(1),
    responsibilities: optionalText,
    requirements: optionalText,
  })
  .strict();
