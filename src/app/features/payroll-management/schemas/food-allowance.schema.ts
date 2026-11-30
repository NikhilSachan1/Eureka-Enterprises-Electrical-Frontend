import * as z from 'zod';
import { uuidField } from '@shared/schemas';

/** Company monthly food allowance in force today. */
export const CompanyFoodAllowanceGetResponseSchema = z.looseObject({
  amount: z.number(),
});

export const FoodAllowanceRowSchema = z.looseObject({
  userId: uuidField,
  employeeId: z.string().nullable(),
  employeeName: z.string(),
  designation: z.string().nullable(),
  /** Own amount; null = the company amount */
  ownAmount: z.number().nullable(),
  monthlyAmount: z.number(),
});

export const FoodAllowanceListGetResponseSchema = z.looseObject({
  companyAmount: z.number(),
  records: z.array(FoodAllowanceRowSchema),
});

/** Own amount; null (or the company amount) = follow the company amount. */
export const FoodAllowanceUpdateRequestSchema = z
  .object({
    amount: z.number().min(0).nullable(),
    remarks: z.string().optional(),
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
  remarks: z.string().nullable(),
  changedBy: z.looseObject({
    name: z.string(),
    employeeId: z.string().nullable(),
  }),
});

export const FoodAllowanceHistoryGetResponseSchema = z.array(
  FoodAllowanceHistoryItemSchema
);
