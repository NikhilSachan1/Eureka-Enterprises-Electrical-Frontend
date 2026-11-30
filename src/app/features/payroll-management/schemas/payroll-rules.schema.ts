import * as z from 'zod';

/** Payroll rules version in force (GET payroll/rules). */
export const PayrollRulesGetResponseSchema = z.looseObject({
  id: z.string(),
  effectiveFrom: z.string().nullable(),
  rules: z.looseObject({
    pf: z.looseObject({
      enabled: z.boolean(),
      employeeRate: z.number(),
      employerEpsRate: z.number(),
      employerEpfRate: z.number(),
      wageCeiling: z.number(),
      epsWageCeiling: z.number(),
    }),
    esic: z.looseObject({
      enabled: z.boolean(),
      employeeRate: z.number(),
      employerRate: z.number(),
      grossThreshold: z.number(),
    }),
    professionalTax: z.looseObject({
      enabled: z.boolean(),
      slabs: z.array(
        z.object({ upTo: z.number().nullable(), amount: z.number() })
      ),
    }),
  }),
});
