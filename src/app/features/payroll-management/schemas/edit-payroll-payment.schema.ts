import * as z from 'zod';
import { dateField, uuidField } from '@shared/schemas';
import { transformDateFormat } from '@shared/utility';

/** Corrects the bank account / paid-on date of paid payslips (POST payroll/payment-details). */
export const EditPayrollPaymentRequestSchema = z
  .object({
    payrollIds: z.array(uuidField).min(1),
    paidFromAccount: uuidField,
    paidOn: dateField,
    reason: z.string().trim().min(1),
  })
  .strict()
  .transform(data => ({
    payrollIds: data.payrollIds,
    paidFromAccountId: data.paidFromAccount,
    paidOn: transformDateFormat(data.paidOn),
    reason: data.reason.trim(),
  }));

export const EditPayrollPaymentResponseSchema = z.looseObject({
  message: z.string().min(1),
  success: z.number(),
  failed: z.number(),
  errors: z.array(z.object({ id: uuidField, error: z.string().min(1) })),
});
