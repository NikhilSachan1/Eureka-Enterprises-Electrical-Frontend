import { dateField, uuidField } from '@shared/schemas';
import { transformDateFormat } from '@shared/utility';
import * as z from 'zod';
import { EDocContext } from '../../types/doc.enum';

/**
 * Workspace filters → document metrics query. Every filter is optional: with none the metrics
 * cover all the sites the user can read.
 */
export const DocumentMetricsGetRequestSchema = z
  .object({
    projectName: uuidField.nullable().optional(),
    companyName: z.array(uuidField).nullable().optional(),
    contractorName: z.array(uuidField).nullable().optional(),
    vendorName: z.array(uuidField).nullable().optional(),
    dateRange: z.array(dateField).nullable().optional(),
    docType: z.nativeEnum(EDocContext).nullable().optional(),
    /** Only this tab's document; the API skips every other query. */
    doc: z.string().optional(),
  })
  .transform(
    ({
      projectName,
      companyName,
      contractorName,
      vendorName,
      dateRange,
      docType,
      doc,
    }) => {
      const [start, end] = dateRange ?? [];
      return {
        ...(projectName ? { siteId: [projectName] } : {}),
        ...(companyName?.length ? { companyId: companyName } : {}),
        ...(contractorName?.length ? { contractorId: contractorName } : {}),
        ...(vendorName?.length ? { vendorId: vendorName } : {}),
        ...(docType ? { partyType: docType } : {}),
        ...(start ? { dateFrom: transformDateFormat(start) } : {}),
        ...(end ? { dateTo: transformDateFormat(end) } : {}),
        ...(doc ? { doc } : {}),
      };
    }
  );

const ApprovalCountsSchema = z.looseObject({
  total: z.number(),
  approved: z.number(),
  pending: z.number(),
  rejected: z.number(),
});

/** Open unlock requests on a document type. */
const UnlockSchema = { unlockRequests: z.number() };

/** An amount in rupees; 0 from an API that does not send it yet. */
const amount = z.number().default(0);

/** Every section is optional: a tab asks for its own document only (`doc`). */
export const DocumentMetricsGetResponseSchema = z
  .looseObject({
    /** Amounts on approved POs (with GST): value, invoiced, still to bill, paid, advance paid. */
    po: ApprovalCountsSchema.extend({
      ...UnlockSchema,
      approvedAmount: amount,
      pendingAmount: amount,
      billedAmount: amount,
      toBillAmount: amount,
      paidAmount: amount,
      advanceAmount: amount,
    }),
    jmc: ApprovalCountsSchema.extend({
      ...UnlockSchema,
      signedCopyMissing: z.number(),
      /** Approved JMCs with no invoice raised yet. */
      notInvoicedCount: z.number().default(0),
    }),
    /** Reports have no approval step. */
    report: z.looseObject({ total: z.number(), ...UnlockSchema }),
    invoice: ApprovalCountsSchema.extend({
      ...UnlockSchema,
      gstPendingCount: z.number(),
      tdsPendingCount: z.number(),
      paymentPendingCount: z.number(),
      /** Approved invoices: billed (with GST), its split, and settled / outstanding of total − TDS. */
      billedAmount: amount,
      pendingAmount: amount,
      taxableAmount: amount,
      gstAmount: amount,
      tdsAmount: amount,
      settledAmount: amount,
      outstandingAmount: amount,
    }),
    bookPayment: z.looseObject({
      total: z.number(),
      ...UnlockSchema,
      /** Bookings already moved through a bank transfer. */
      transferredCount: z.number().default(0),
      /** Bookings still waiting for their bank transfer. */
      transferPendingCount: z.number(),
      bookedAmount: amount,
      transferredAmount: amount,
      toTransferAmount: amount,
    }),
    advance: ApprovalCountsSchema.extend({
      unadjustedCount: z.number(),
      unadjustedAmount: z.number(),
      /** Given (approved), adjusted against invoices, refunded / booked as loss. */
      approvedAmount: amount,
      pendingAmount: amount,
      adjustedAmount: amount,
      recoveredAmount: amount,
    }),
    /** Advance balances booked as loss (approved) and waiting for approval. */
    loss: ApprovalCountsSchema.extend({
      lossAmount: z.number(),
      pendingAmount: z.number(),
    }),
    gst: z.looseObject({
      total: z.number(),
      /** Matched on the GST portal (GSTR-1 / GSTR-2B). */
      verified: z.number(),
      verificationPending: z.number(),
      /** Held GST: not released / received, release booked, moved. */
      holdPending: z.number(),
      holdInProcess: z.number(),
      holdSettled: z.number(),
      holdPendingAmount: z.number(),
      totalAmount: amount,
      verifiedAmount: amount,
    }),
    tds: z.looseObject({
      total: z.number(),
      /** Verified in 26Q (vendor) / 26AS (contractor). */
      verified: z.number(),
      verificationPending: z.number(),
      /** Vendor TDS deposited by challan, or not yet. */
      challanDeposited: z.number(),
      challanPending: z.number(),
      challanPendingAmount: z.number(),
      totalAmount: amount,
      verifiedAmount: amount,
    }),
    /** Money moved: out / in, and what it paid (invoice, advance, GST). */
    bankTransfer: z.looseObject({
      total: z.number(),
      totalAmount: amount,
      paidAmount: amount,
      receivedAmount: amount,
      invoiceAmount: amount,
      advanceAmount: amount,
      gstAmount: amount,
    }),
    paymentRequest: ApprovalCountsSchema.extend({
      requestedAmount: amount,
      pendingAmount: amount,
      approvedAmount: amount,
    }),
  })
  .partial();

export type IDocumentMetricsGetFormDto = z.input<
  typeof DocumentMetricsGetRequestSchema
>;
export type IDocumentMetricsGetResponseDto = z.infer<
  typeof DocumentMetricsGetResponseSchema
>;
