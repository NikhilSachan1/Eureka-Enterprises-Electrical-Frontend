import * as z from 'zod';

export const RejectAdvanceLossRequestSchema = z
  .object({
    remarks: z.string().min(1),
  })
  .strict()
  .transform(data => ({
    reason: data.remarks.trim(),
  }));

export const RejectAdvanceLossResponseSchema = z.looseObject({
  message: z.string(),
});
