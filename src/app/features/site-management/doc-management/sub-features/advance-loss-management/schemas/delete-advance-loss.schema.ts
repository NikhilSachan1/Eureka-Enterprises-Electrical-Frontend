import * as z from 'zod';

export const DeleteAdvanceLossResponseSchema = z.looseObject({
  message: z.string(),
});
