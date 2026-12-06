import * as z from 'zod';
import { dateField, uuidField } from '@shared/schemas';

/** Month of the salary bank report (PDF for the bank). */
export const PayrollBankReportRequestSchema = z
  .object({ monthYear: dateField, account: uuidField })
  .strict()
  .transform(({ monthYear, account }) => ({
    month: monthYear.getMonth() + 1,
    year: monthYear.getFullYear(),
    accountId: account,
  }));
