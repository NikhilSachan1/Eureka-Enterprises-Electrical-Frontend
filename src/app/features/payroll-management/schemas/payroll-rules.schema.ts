import * as z from 'zod';

export const SalarySplitSlabSchema = z.looseObject({
  upTo: z.number().nullable(),
  basicPercent: z.number(),
  hraPercent: z.number(),
  specialAllowancePercent: z.number(),
});

export const PayrollRulesSchema = z.looseObject({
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
  salarySplit: z.looseObject({
    slabs: z.array(SalarySplitSlabSchema),
  }),
});

/** Payroll rules version in force (GET payroll/rules). */
export const PayrollRulesGetResponseSchema = z.looseObject({
  id: z.string(),
  effectiveFrom: z.string().nullable(),
  rules: PayrollRulesSchema,
});

/** Every payroll rules version (GET payroll/rules/versions), newest first. */
export const PayrollRulesVersionsGetResponseSchema = z.array(
  z.looseObject({
    id: z.string(),
    effectiveFrom: z.string().nullable(),
    effectiveTo: z.string().nullable(),
    status: z.enum(['CURRENT', 'UPCOMING', 'PAST']),
    rules: PayrollRulesSchema,
    payrollCount: z.number(),
    editable: z.boolean(),
    createdByName: z.string().nullable(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
);

export const PayrollRulesVersionSaveRequestSchema = z
  .object({
    effectiveFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    rules: PayrollRulesSchema,
  })
  .strict();

export const PayrollRulesVersionSaveResponseSchema = z.looseObject({
  message: z.string(),
});
