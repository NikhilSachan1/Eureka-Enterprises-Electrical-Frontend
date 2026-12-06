import * as z from 'zod';

/** One event of a payslip's activity trail (GET payroll/:id/timeline). */
export const PayrollTimelineLogSchema = z.looseObject({
  id: z.string(),
  action: z.string(),
  fromStatus: z.string().nullable().optional(),
  toStatus: z.string().nullable().optional(),
  remarks: z.string().nullable().optional(),
  changes: z
    .record(
      z.string(),
      z.object({ from: z.coerce.number(), to: z.coerce.number() })
    )
    .nullable()
    .optional()
    .catch(null),
  createdAt: z.string(),
  createdByUser: z
    .looseObject({
      firstName: z.string().nullable().optional(),
      lastName: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
});

export const PayrollTimelineGetResponseSchema = z.array(
  PayrollTimelineLogSchema
);
