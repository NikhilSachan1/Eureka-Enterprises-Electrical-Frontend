import { dateField, uuidField } from '@shared/schemas';
import { roundCurrencyAmount } from '@shared/utility';
import { transformDateFormat } from '@shared/utility/date-time.util';
import * as z from 'zod';

const trimmedOrUndefined = (
  value: string | null | undefined
): string | undefined => (value?.trim() ? value.trim() : undefined);

/**
 * A vendor refund of an advance: saved as a bank transfer received on the vendor side, linked to
 * the advance. Final on save (locked), like any bank transfer.
 */
export const AddAdvanceRefundRequestSchema = z
  .object({
    advancePaymentId: uuidField,
    transferDate: dateField,
    amount: z.number().min(0.01),
    utrNumber: z.string().trim().min(1),
    receivedInAccount: uuidField,
    fileKey: z.string().nullable(),
    fileName: z.string().nullable(),
    remarks: z.string().nullable(),
  })
  .strict()
  .transform(data => ({
    advancePaymentId: data.advancePaymentId,
    transferDate: transformDateFormat(data.transferDate),
    transferAmount: roundCurrencyAmount(Number(data.amount)),
    utrNumber: data.utrNumber,
    paidFromAccountId: data.receivedInAccount,
    proofFileKey: data.fileKey ?? undefined,
    proofFileName: data.fileName ?? undefined,
    remarks: trimmedOrUndefined(data.remarks),
  }));

export const AddAdvanceRefundResponseSchema = z.looseObject({
  message: z.string(),
  id: z.string().optional(),
});
