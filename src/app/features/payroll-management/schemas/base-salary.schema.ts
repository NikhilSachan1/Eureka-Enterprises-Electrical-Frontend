import * as z from 'zod';

/**
 * Salary structure form: earnings and whether PF applies. PF / ESIC amounts are
 * not entered — the payroll rules work them out every month.
 */
export const SalaryBaseSchema = z.looseObject({
  basicSalary: z.number(),
  hra: z.number(),
  specialAllowance: z.number(),
  pfApplicable: z.boolean(),
});
