import { dateField, uuidField } from '@shared/schemas';
import { roundCurrencyAmount } from '@shared/utility';
import { transformDateFormat } from '@shared/utility/date-time.util';
import * as z from 'zod';

/** Close (part of) an advance's open balance as a loss; it waits for approval. */
export const AddAdvanceLossRequestSchema = z
  .object({
    advancePaymentId: uuidField,
    lossDate: dateField,
    amount: z.number().min(0.01),
    fileKey: z.string().nullable(),
    fileName: z.string().nullable(),
    remarks: z.string().trim().min(1),
  })
  .strict()
  .transform(data => ({
    advancePaymentId: data.advancePaymentId,
    lossDate: transformDateFormat(data.lossDate),
    amount: roundCurrencyAmount(Number(data.amount)),
    fileKey: data.fileKey ?? undefined,
    fileName: data.fileName ?? undefined,
    remarks: data.remarks,
  }));

export const AddAdvanceLossResponseSchema = z.looseObject({
  message: z.string(),
  id: z.string().optional(),
});
