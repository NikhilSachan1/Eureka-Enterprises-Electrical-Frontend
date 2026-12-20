import {
  dateField,
  isoDateTimeField,
  onlyDateStringField,
  uuidField,
} from '@shared/schemas';
import { roundCurrencyAmount } from '@shared/utility/number.util';
import * as z from 'zod';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';

export const BankTransferBaseSchema = z.looseObject({
  id: uuidField,
  createdAt: isoDateTimeField,
  siteId: uuidField,
  partyType: z.enum(EDocContext),
  /** REGULAR (invoice / advance payment) | GST (held GST released to vendor / received from client). */
  paymentType: z.string().optional(),
  invoiceId: uuidField.nullable(),
  bookPaymentId: uuidField.nullable(),
  utrNumber: z.string(),
  transferDate: onlyDateStringField,
  transferAmount: z.string(),
  proofFileKey: z.string().nullable(),
  proofFileName: z.string().nullable(),
  paidFromAccountId: uuidField.nullable().optional(),
  remarks: z.string().nullable(),
  /** PAID (money out, debit) | RECEIVED (money in, credit). Vendor side RECEIVED = advance refund. */
  direction: z.string().nullable().optional(),
  /** Advance refund only: the advance the money belongs to. */
  advancePaymentId: uuidField.nullable().optional(),
  /** Locked on create; an admin unlocks it before it can be edited or deleted. */
  isLocked: z.boolean().optional(),
});

const bankTransferMoneyFieldSchema = z.coerce
  .number()
  .transform(val => roundCurrencyAmount(val));

export const BankTransferUpsertShapeSchema = z
  .object({
    partyType: z.enum(EDocContext),
    invoiceNumber: uuidField.nullable(),
    bookPaymentNumber: uuidField.nullable(),
    utrNumber: z.string(),
    transferDate: dateField,
    transferAmount: bankTransferMoneyFieldSchema,
    transferProofFileKey: z.string().nullable(),
    transferProofFileName: z.string().nullable(),
    paidFromAccount: uuidField.nullable(),
    remarks: z.string().nullable(),
  })
  .strict();
