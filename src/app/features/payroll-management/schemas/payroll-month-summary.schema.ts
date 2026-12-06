import * as z from 'zod';
import { dateField, uuidField } from '@shared/schemas';
import { EPayslipStatus } from '../types/payroll.enum';

export const PayrollMonthSummaryRequestSchema = z
  .object({ monthYear: dateField })
  .strict()
  .transform(({ monthYear }) => ({
    month: monthYear.getMonth() + 1,
    year: monthYear.getFullYear(),
  }));

export const PayrollMonthSummaryResponseSchema = z.looseObject({
  month: z.number().int(),
  year: z.number().int(),
  monthOver: z.boolean(),
  eligible: z.number().int().nonnegative(),
  pendingUserIds: z.array(uuidField),
  counts: z.record(z.enum(EPayslipStatus), z.number().int().nonnegative()),
  editedDrafts: z.number().int().nonnegative(),
  netPayable: z.coerce.number(),
  paidNet: z.coerce.number(),
});
