import * as z from 'zod';
import { EInvoiceLedgerStatementKind } from '../types/invoice-ledger.enum';

/** A payment / GST voucher's parts: which bill (or advance) each transfer in it went to. */
export const InvoiceLedgerStatementAgainstSchema = z.looseObject({
  ref: z.string().nullable(),
  amount: z.coerce.number(),
});

/** Narration details; which fields are present depends on the line's kind. */
export const InvoiceLedgerStatementInfoSchema = z.looseObject({
  basic: z.coerce.number().optional(),
  gst: z.coerce.number().optional(),
  gstPercentage: z.coerce.number().nullable().optional(),
  gstType: z.string().optional(),
  isGstHold: z.boolean().nullable().optional(),
  tdsPercentage: z.coerce.number().nullable().optional(),
  poNumber: z.string().nullable().optional(),
  siteName: z.string().nullable().optional(),
  bank: z.string().nullable().optional(),
  against: z.array(InvoiceLedgerStatementAgainstSchema).optional(),
});

export const InvoiceLedgerStatementEntrySchema = z.looseObject({
  date: z.string(),
  kind: z.enum(EInvoiceLedgerStatementKind),
  ref: z.string().nullable(),
  party: z.string().nullable(),
  /** Adds to what is owed (a bill's gross value). */
  amountIn: z.number(),
  /** Settles it (TDS, payment / receipt, GST transfer). */
  amountOut: z.number(),
  /** After this line; positive = still owed. */
  balance: z.number(),
  info: InvoiceLedgerStatementInfoSchema,
});

/** The party account for the filters: opening, one page of vouchers, totals and closing. */
export const InvoiceLedgerStatementResponseSchema = z.looseObject({
  from: z.string().nullable(),
  to: z.string().nullable(),
  opening: z.number(),
  totalIn: z.number(),
  totalOut: z.number(),
  closing: z.number(),
  totalRecords: z.number().int().nonnegative(),
  records: z.array(InvoiceLedgerStatementEntrySchema),
});
