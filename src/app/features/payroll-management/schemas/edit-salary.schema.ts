import * as z from 'zod';
import { SalaryBaseSchema } from './base-salary.schema';

export const SalaryEditRequestSchema = z
  .object({
    ...SalaryBaseSchema.shape,
    comments: z.string(),
  })
  .strict()
  .transform(data => ({
    basic: data.basicSalary,
    hra: data.hra,
    specialAllowance: data.specialAllowance,
    conveyanceAllowance: 0,
    medicalAllowance: 0,
    tds: data.tds,
    pfApplicable: data.pfApplicable,
    remarks: data.comments,
  }));

export const SalaryEditResponseSchema = z.looseObject({
  message: z.string(),
});
