import * as z from 'zod';
import { transformDateFormat } from '@shared/utility';
import { dateField, uuidField } from '@shared/schemas';

/** Company monthly food allowance in force today. */
export const CompanyFoodAllowanceGetResponseSchema = z.looseObject({
  amount: z.number(),
});

export const CompanyFoodAllowanceUpdateRequestSchema = z
  .object({
    amount: z.number().min(0),
    effectiveFrom: dateField,
  })
  .strict()
  .transform(data => ({
    amount: data.amount,
    effectiveFrom: transformDateFormat(data.effectiveFrom),
  }));

export const CompanyFoodAllowanceUpdateResponseSchema = z.looseObject({
  message: z.string(),
});

export const FoodAllowanceRowSchema = z.looseObject({
  userId: uuidField,
  employeeId: z.string().nullable(),
  employeeName: z.string(),
  ownAmount: z.number().nullable(),
  monthlyAmount: z.number(),
});

export const FoodAllowanceListGetResponseSchema = z.looseObject({
  companyAmount: z.number(),
  records: z.array(FoodAllowanceRowSchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
});

export const FoodAllowanceListGetRequestSchema = z.object({
  page: z.number().int().min(1).optional(),
  limit: z.number().int().min(1).optional(),
  search: z.string().optional(),
});

/** Own amount; null (or the company amount) = follow the company amount. */
export const FoodAllowanceUpdateRequestSchema = z
  .object({
    amount: z.number().min(0).nullable(),
  })
  .strict();

export const FoodAllowanceUpdateResponseSchema = z.looseObject({
  message: z.string(),
});

export const FoodAllowanceHistoryItemSchema = z.looseObject({
  id: z.string(),
  amount: z.number().nullable(),
  effectiveFrom: z.string(),
  effectiveTo: z.string().nullable(),
  changedAt: z.string(),
  changedBy: z.looseObject({
    name: z.string(),
    employeeId: z.string().nullable(),
  }),
});

export const FoodAllowanceHistoryGetResponseSchema = z.array(
  FoodAllowanceHistoryItemSchema
);
