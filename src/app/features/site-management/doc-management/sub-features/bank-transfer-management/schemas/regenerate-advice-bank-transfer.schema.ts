import * as z from 'zod';

/** Response of `POST bank-transfers/:id/regenerate-advice`. */
export const RegenerateAdviceBankTransferResponseSchema = z.looseObject({
  message: z.string(),
});
