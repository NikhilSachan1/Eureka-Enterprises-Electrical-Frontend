import * as z from 'zod';
import { uuidField } from '@shared/schemas';

/** A job as GET /public/careers/jobs/:id returns it (only the fields the portal shows). */
export const CareerJobResponseSchema = z.looseObject({
  id: uuidField,
  title: z.string().min(1),
  designationLabel: z.string().nullable(),
  location: z.string().min(1),
  employmentType: z.string().min(1),
  experienceMinYears: z.coerce.number(),
  experienceMaxYears: z.coerce.number().nullable(),
  /** Null unless HR chose to show the salary. */
  salaryMin: z.coerce.number().nullable().optional(),
  salaryMax: z.coerce.number().nullable().optional(),
  openings: z.number().int().optional(),
  qualificationLabels: z.array(z.string()).optional(),
  skills: z.array(z.string()).optional(),
  description: z.string().optional(),
  responsibilities: z.string().nullable().optional(),
  requirements: z.string().nullable().optional(),
  applicationDeadline: z.string().nullable(),
  publishedAt: z.string().nullable().optional(),
});

export const CareerJobListRequestSchema = z
  .object({
    page: z.number().int().min(1),
    pageSize: z.number().int().min(1).max(20),
  })
  .strict();

export const CareerJobListResponseSchema = z.looseObject({
  records: z.array(CareerJobResponseSchema),
  totalRecords: z.number().int().nonnegative(),
});
