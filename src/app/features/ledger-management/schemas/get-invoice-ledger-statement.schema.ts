import * as z from 'zod';
import { EInvoiceLedgerStatementKind } from '../types/invoice-ledger.enum';

/** A payment / GST voucher's parts: which bill (or advance) each transfer in it went to. */
export const InvoiceLedgerStatementAgainstSchema = z.looseObject({
  ref: z.string().nullable(),
  amount: z.coerce.number(),
  /** The PO the transfer (or the TDS) was made against. */
  po: z.string().nullable().optional(),
  /** TDS journal: the bill's basic value and TDS rate. */
  basic: z.coerce.number().nullable().optional(),
  tdsPercentage: z.coerce.number().nullable().optional(),
});

/** Where an entry belongs: project (site) and client company. */
export const InvoiceLedgerStatementSiteSchema = z.looseObject({
  siteName: z.string().nullable().optional(),
  siteCity: z.string().nullable().optional(),
  siteState: z.string().nullable().optional(),
  companyName: z.string().nullable().optional(),
});

/** Narration details; which fields are present depends on the line's kind. */
export const InvoiceLedgerStatementInfoSchema =
  InvoiceLedgerStatementSiteSchema.extend({
    basic: z.coerce.number().optional(),
    gst: z.coerce.number().optional(),
    gstPercentage: z.coerce.number().nullable().optional(),
    gstType: z.string().optional(),
    isGstHold: z.boolean().nullable().optional(),
    tdsPercentage: z.coerce.number().nullable().optional(),
    poNumber: z.string().nullable().optional(),
    bank: z.string().nullable().optional(),
    against: z.array(InvoiceLedgerStatementAgainstSchema).optional(),
    /** TDS journal: every bill's TDS in it was released (challan deposited). */
    released: z.boolean().nullable().optional(),
    /** Payment / GST voucher: every PO it was paid against. */
    poNumbers: z.array(z.string()).nullable().optional(),
    /** Payment / GST voucher: every project whose bills it paid. */
    sites: z.array(InvoiceLedgerStatementSiteSchema).nullable().optional(),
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
