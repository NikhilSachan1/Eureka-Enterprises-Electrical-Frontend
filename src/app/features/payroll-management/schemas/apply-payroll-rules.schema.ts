import * as z from 'zod';
import { dateField } from '@shared/schemas';
import { transformDateFormat } from '@shared/utility';

export const PayrollRulesApplyRequestSchema = z
  .object({
    effectiveFrom: dateField,
  })
  .strict()
  .transform(data => ({
    effectiveFrom: transformDateFormat(data.effectiveFrom),
  }));

export const PayrollRulesApplyResponseSchema = z.looseObject({
  revised: z.number(),
  unchanged: z.number(),
  skipped: z.array(
    z.looseObject({
      employeeName: z.string(),
      employeeId: z.string().nullable(),
      reason: z.string(),
    })
  ),
});

export const FoodAllowanceResetRequestSchema = z
  .object({
    effectiveFrom: dateField,
  })
  .strict()
  .transform(data => ({
    effectiveFrom: transformDateFormat(data.effectiveFrom),
  }));

export const FoodAllowanceResetResponseSchema = z.looseObject({
  reset: z.number(),
});
