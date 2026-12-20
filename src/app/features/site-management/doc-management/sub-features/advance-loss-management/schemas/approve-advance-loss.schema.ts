import * as z from 'zod';

export const ApproveAdvanceLossRequestSchema = z.object({}).strict();

export const ApproveAdvanceLossResponseSchema = z.looseObject({
  message: z.string(),
});
