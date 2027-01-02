import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import {
  dateField,
  FilterSchema,
  isoDateTimeField,
  onlyDateStringField,
  uuidField,
} from '@shared/schemas';
import { transformDateFormat } from '@shared/utility';
import * as z from 'zod';

const { sortOrder, sortField, pageSize, page, search } = FilterSchema.shape;

export const TdsEntryGetRequestSchema = z
  .object({
    projectName: uuidField.nullable().optional(),
    /** The entries of one invoice (the bills list). */
    invoiceId: uuidField.optional(),
    contractorName: z.array(uuidField).nullable().optional(),
    vendorName: z.array(uuidField).nullable().optional(),
    partyType: z.enum(EDocContext).optional(),
    verificationStatus: z
      .union([z.boolean(), z.literal('true'), z.literal('false')])
      .nullable()
      .optional(),
    challanStatus: z
      .enum(['PENDING', 'DEPOSITED', 'NOT_APPLICABLE'])
      .nullable()
      .optional(),
    /** Financial-year quarter of the invoice date: Q1 = Apr–Jun … Q4 = Jan–Mar. */
    quarter: z.enum(['Q1', 'Q2', 'Q3', 'Q4']).nullable().optional(),
    dateRange: z.array(dateField).nullable().optional(),
    /** Invoice number (partial). */
    search,
    sortOrder,
    sortField,
    pageSize,
    page,
  })
  .strict()
  .transform(
    ({
      projectName,
      contractorName,
      vendorName,
      partyType,
      verificationStatus,
      challanStatus,
      quarter,
      dateRange,
      ...rest
    }) => {
      const [start, end] = dateRange ?? [];
      return {
        ...rest,
        siteId: projectName,
        contractorId: contractorName,
        vendorId: vendorName,
        partyType,
        isVerified:
          verificationStatus === null || verificationStatus === undefined
            ? undefined
            : typeof verificationStatus === 'boolean'
              ? verificationStatus
              : verificationStatus === 'true',
        challanStatus: challanStatus ?? undefined,
        quarter: quarter ?? undefined,
        dateFrom: transformDateFormat(start),
        dateTo: transformDateFormat(end),
      };
    }
  );

const TdsInvoiceReferenceSchema = z.looseObject({
  invoiceNumber: z.string().nullable(),
  invoiceDate: onlyDateStringField.optional(),
  /** TDS rate of the invoice (varies per invoice). */
  tdsPercentage: z.union([z.string(), z.number()]).nullable().optional(),
  jmc: z
    .looseObject({
      jmcNumber: z.string().nullable(),
      po: z
        .looseObject({
          poNumber: z.string(),
        })
        .nullable()
        .optional(),
    })
    .nullable()
    .optional(),
});

export const TdsEntryGetBaseResponseSchema = z.looseObject({
  id: uuidField,
  partyType: z.enum(EDocContext),
  siteId: uuidField,
  contractorId: uuidField.nullable(),
  vendorId: uuidField.nullable(),
  taxableAmount: z.string(),
  tdsAmount: z.string(),
  /** Purchase: filed in our 26Q. Sale: credited in our Form 26AS. */
  isVerified: z.boolean(),
  verifiedAt: isoDateTimeField.nullable(),
  verifiedBy: uuidField.nullable(),
  verifyFileKey: z.string().nullable(),
  /** Purchase only: the challan this deduction was deposited with. */
  tdsPaymentId: uuidField.nullable(),
  tdsPayment: z
    .looseObject({
      utrNumber: z.string().nullable(),
      paymentDate: z.string().nullable(),
      fileKey: z.string().nullable(),
      remarks: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  /** Invoice the deduction belongs to (TDS is projected at invoice approval). */
  invoice: TdsInvoiceReferenceSchema.nullable().optional(),
  // Legacy entries that were projected from a bank transfer / book payment.
  bankTransfer: z
    .looseObject({
      transferDate: onlyDateStringField,
      invoice: TdsInvoiceReferenceSchema.nullable().optional(),
    })
    .nullable()
    .optional(),
  bookPayment: z
    .looseObject({
      paymentTotalAmount: z.string(),
      bookingDate: onlyDateStringField,
      invoice: TdsInvoiceReferenceSchema.nullable().optional(),
    })
    .nullable()
    .optional(),
  site: z.looseObject({
    name: z.string(),
    city: z.string(),
    state: z.string(),
    company: z.looseObject({
      name: z.string(),
    }),
  }),
  contractor: z
    .looseObject({
      name: z.string(),
    })
    .nullable(),
  vendor: z
    .looseObject({
      name: z.string(),
    })
    .nullable(),
});

export const TdsEntryGetResponseSchema = z.looseObject({
  records: z.array(TdsEntryGetBaseResponseSchema),
  totalRecords: z.number().int().nonnegative(),
});
