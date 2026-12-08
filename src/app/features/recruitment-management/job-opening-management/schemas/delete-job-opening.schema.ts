import * as z from 'zod';

export const JobOpeningDeleteResponseSchema = z.looseObject({
  message: z.string(),
});
