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
      // Amount edits carry numbers; payment corrections carry text (bank, date).
      z.object({
        from: z.union([z.number(), z.string()]).nullable(),
        to: z.union([z.number(), z.string()]).nullable(),
      })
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
