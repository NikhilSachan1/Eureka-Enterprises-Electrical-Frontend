import * as z from 'zod';
import { dateField, uuidField } from '@shared/schemas';
import { transformDateFormat } from '@shared/utility';

/**
 * Corrects the payment details of a paid line (POST …/items/:itemId/payment-details).
 * Cash lines have no UTR and no source account.
 */
export const EditPaymentSheetItemPaymentRequestSchema = z
  .object({
    paidDate: dateField,
    transactionId: z.string().trim().nullable().optional(),
    paidFromAccount: uuidField.nullable().optional(),
    remarks: z.string().trim().min(1),
  })
  .strict()
  .transform(data => ({
    paidDate: transformDateFormat(data.paidDate),
    ...(data.transactionId && { utrNumber: data.transactionId.trim() }),
    ...(data.paidFromAccount && { paidFromAccountId: data.paidFromAccount }),
    reason: data.remarks.trim(),
  }));

export const EditPaymentSheetItemPaymentResponseSchema = z.looseObject({
  message: z.string(),
});
