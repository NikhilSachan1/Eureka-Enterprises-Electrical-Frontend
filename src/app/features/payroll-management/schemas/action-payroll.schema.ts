import * as z from 'zod';
import { dateField, uuidField } from '@shared/schemas';
import { transformDateFormat } from '@shared/utility';
import { EPayslipStatus } from '../types/payroll.enum';

export const ActionPayrollRequestSchema = z
  .object({
    payrollIds: z.array(uuidField),
    actionName: z.enum(EPayslipStatus).nullable().optional(),
    comment: z.string().nullable().optional(),
    /** Mark as paid: company account it was paid from, and the date. */
    paidFromAccount: uuidField.nullable().optional(),
    paidOn: dateField.nullable().optional(),
  })
  .strict()
  .transform(data => {
    return {
      payrollIds: data.payrollIds,
      targetStatus: data.actionName,
      reason: data.comment ?? undefined,
      ...(data.paidFromAccount && { paidFromAccountId: data.paidFromAccount }),
      ...(data.paidOn && { paidOn: transformDateFormat(data.paidOn) }),
    };
  });

export const ActionPayrollResponseSchema = z.looseObject({
  message: z.string().min(1),
  success: z.number(),
  failed: z.number(),
  errors: z.array(
    z.object({
      id: uuidField,
      error: z.string().min(1),
    })
  ),
});
