import * as z from 'zod';
import { AuditSchema, FilterSchema } from '@shared/schemas';
import { JobOpeningBaseSchema } from './base-job-opening.schema';
import {
  EJobEmploymentType,
  EJobOpeningStatus,
} from '../types/job-opening.enum';

const { sortOrder, sortField, pageSize, page, search } = FilterSchema.shape;

export const JobOpeningGetRequestSchema = z
  .object({
    status: z.enum(EJobOpeningStatus).nullable().optional(),
    employmentType: z.enum(EJobEmploymentType).nullable().optional(),
    sortOrder,
    sortField,
    pageSize,
    page,
    search,
  })
  .strict()
  .transform(({ status, employmentType, sortField: _sortField, ...rest }) => ({
    ...rest,
    status: status ?? undefined,
    employmentType: employmentType ?? undefined,
  }));

export const JobOpeningGetBaseResponseSchema = z.looseObject({
  ...JobOpeningBaseSchema.shape,
  ...AuditSchema.shape,
});

export const JobOpeningGetResponseSchema = z.looseObject({
  records: z.array(JobOpeningGetBaseResponseSchema),
  totalRecords: z.number().int().nonnegative(),
});
