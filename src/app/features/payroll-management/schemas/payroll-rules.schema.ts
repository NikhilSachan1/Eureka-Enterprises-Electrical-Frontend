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
    /** Covered while the monthly basic is at most this; ESIC is taken on basic, like PF. */
    basicThreshold: z.number(),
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

/** A payroll rules version in the version picker (no rule values). */
export const PayrollRulesVersionSummarySchema = z.looseObject({
  id: z.string(),
  effectiveFrom: z.string().nullable(),
  effectiveTo: z.string().nullable(),
  status: z.enum(['CURRENT', 'UPCOMING', 'PAST']),
  payrollCount: z.number(),
  editable: z.boolean(),
  createdByName: z.string().nullable(),
  createdAt: z.string(),
});

export const PayrollRulesVersionsGetRequestSchema = z.object({
  page: z.number().int().min(1),
  limit: z.number().int().min(1).max(100),
  /** API date: only versions still in force on or after it. */
  fromDate: z.string().optional(),
  /** API date: only versions that start on or before it. */
  toDate: z.string().optional(),
});

/** One page of versions (GET payroll/rules/versions), newest first. */
export const PayrollRulesVersionsGetResponseSchema = z.looseObject({
  records: z.array(PayrollRulesVersionSummarySchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
});

/** One version with its rules and the previous version's (GET payroll/rules/versions/:id). */
export const PayrollRulesVersionDetailGetResponseSchema =
  PayrollRulesVersionSummarySchema.extend({
    rules: PayrollRulesSchema,
    previousRules: PayrollRulesSchema.nullable(),
  });

export const PayrollRulesVersionSaveRequestSchema = z
  .object({
    effectiveFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    rules: PayrollRulesSchema,
  })
  .strict();

export const PayrollRulesVersionSaveResponseSchema = z.looseObject({
  message: z.string(),
});
