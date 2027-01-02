import {
  dateField,
  FilterSchema,
  isoDateTimeField,
  UserSchema,
  uuidField,
} from '@shared/schemas';
import { makeFieldsNullable, transformDateFormat } from '@shared/utility';
import * as z from 'zod';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';

const { pageSize, page, search } = FilterSchema.shape;

export const AdvancePaymentGetRequestSchema = z
  .object({
    projectName: uuidField.nullable().optional(),
    companyName: z.array(uuidField).nullable().optional(),
    /** The tab's side: PURCHASE = vendor advances paid, SALE = contractor advances received. */
    docType: z.enum(EDocContext).optional(),
    contractorName: z.array(uuidField).nullable().optional(),
    vendorName: z.array(uuidField).nullable().optional(),
    approvalStatus: z.array(z.string()).nullable().optional(),
    poNumber: z.string().nullable().optional(),
    dateRange: z.array(dateField).nullable().optional(),
    pageSize,
    page,
    search,
  })
  .transform(
    ({
      projectName,
      companyName,
      docType,
      contractorName,
      vendorName,
      approvalStatus,
      poNumber,
      dateRange,
      page: requestPage,
      pageSize: requestPageSize,
      search: requestSearch,
    }) => {
      return {
        siteId: projectName ? [projectName] : undefined,
        companyId: companyName?.length ? companyName : undefined,
        partyType: docType,
        contractorId: contractorName?.length ? contractorName : undefined,
        vendorId: vendorName?.length ? vendorName : undefined,
        poNumber:
          poNumber === null || poNumber === undefined || poNumber === ''
            ? undefined
            : poNumber,
        approvalStatus: approvalStatus?.length ? approvalStatus : undefined,
        ...(dateRange?.[0]
          ? { dateFrom: transformDateFormat(dateRange[0]) }
          : {}),
        ...(dateRange?.[1]
          ? { dateTo: transformDateFormat(dateRange[1]) }
          : {}),
        search:
          requestSearch === null ||
          requestSearch === undefined ||
          requestSearch === ''
            ? undefined
            : requestSearch,
        page: requestPage,
        pageSize: requestPageSize,
      };
    }
  );

const nullableAmountField = z.union([z.string(), z.number()]).nullable();

const AdvancePaymentPartySchema = z.looseObject({
  id: uuidField.optional(),
  name: z.string().optional(),
  city: z.string().nullable().optional(),
  state: z.string().nullable().optional(),
});

const AdvancePaymentPoSchema = z.looseObject({
  id: uuidField.optional(),
  poNumber: z.string().optional(),
  poDate: z.string().nullable().optional(),
  taxableAmount: nullableAmountField.optional(),
  gstAmount: nullableAmountField.optional(),
  gstPercentage: nullableAmountField.optional(),
  totalAmount: nullableAmountField.optional(),
});

export const AdvancePaymentGetBaseResponseSchema = z.looseObject({
  id: uuidField,
  /** PURCHASE: paid to the vendor. SALE: received from the contractor. */
  partyType: z.enum(EDocContext).optional(),
  contractorId: uuidField.nullable().optional(),
  advanceNumber: z.string().nullable().optional(),
  poId: uuidField.nullable().optional(),
  poNumber: z.string().nullable().optional(),
  siteId: uuidField.nullable().optional(),
  siteName: z.string().nullable().optional(),
  vendorId: uuidField.nullable().optional(),
  vendorName: z.string().nullable().optional(),
  advanceDate: z.string().nullable().optional(),
  amount: z.union([z.string(), z.number()]),
  settledAmount: nullableAmountField.optional(),
  balanceAmount: nullableAmountField.optional(),
  /** Vendor: bank-transferred to the vendor so far. Contractor: received from the contractor so far. */
  paidAmount: nullableAmountField.optional(),
  /** Closed without an invoice: refunds received + approved losses (not part of settledAmount). */
  recoveredAmount: nullableAmountField.optional(),
  refundedAmount: nullableAmountField.optional(),
  lossAmount: nullableAmountField.optional(),
  pendingLossAmount: nullableAmountField.optional(),
  /** What a new refund / loss may still take. */
  closableAmount: nullableAmountField.optional(),
  /** Refunds (bank transfers received, final) and losses (with approval), oldest first. */
  closures: z
    .array(
      z.looseObject({
        id: uuidField,
        /** REFUND | LOSS */
        type: z.string(),
        date: z.string().nullable().optional(),
        amount: z.union([z.string(), z.number()]),
        utrNumber: z.string().nullable().optional(),
        approvalStatus: z.string(),
        rejectionReason: z.string().nullable().optional(),
        remarks: z.string().nullable().optional(),
      })
    )
    .optional(),
  isFullySettled: z.boolean().optional(),
  fileKey: z.string().nullable().optional(),
  fileName: z.string().nullable().optional(),
  remarks: z.string().nullable().optional(),
  approvalStatus: z.string(),
  approvalAt: isoDateTimeField.nullable().optional(),
  rejectionReason: z.string().nullable().optional(),
  hasBookPayment: z.boolean().optional(),
  createdAt: isoDateTimeField.optional(),
  createdByUser: UserSchema.nullable().optional(),
  approvalByUser: makeFieldsNullable(UserSchema).nullable().optional(),
  site: AdvancePaymentPartySchema.nullable().optional(),
  company: AdvancePaymentPartySchema.nullable().optional(),
  vendor: AdvancePaymentPartySchema.nullable().optional(),
  contractor: AdvancePaymentPartySchema.nullable().optional(),
  po: AdvancePaymentPoSchema.nullable().optional(),
});

export const AdvancePaymentGetResponseSchema = z.looseObject({
  records: z.array(AdvancePaymentGetBaseResponseSchema),
  totalRecords: z.number().int().nonnegative(),
});
