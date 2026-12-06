import {
  dateField,
  FilterSchema,
  onlyDateStringField,
  uuidField,
} from '@shared/schemas';
import { transformDateFormat } from '@shared/utility';
import * as z from 'zod';

const { pageSize, page, search } = FilterSchema.shape;

export const PaymentRequestGetRequestSchema = z
  .object({
    projectName: uuidField.nullable().optional(),
    companyName: z.array(uuidField).nullable().optional(),
    vendorName: z.array(uuidField).nullable().optional(),
    approvalStatus: z.array(z.string()).nullable().optional(),
    invoiceId: uuidField.nullable().optional(),
    invoiceNumber: z.string().nullable().optional(),
    dateRange: z.array(dateField).nullable().optional(),
    pageSize,
    page,
    search,
  })
  .transform(
    ({
      projectName,
      companyName,
      vendorName,
      approvalStatus,
      invoiceId,
      invoiceNumber,
      dateRange,
      page: requestPage,
      pageSize: requestPageSize,
    }) => {
      const [status] = approvalStatus ?? [];
      return {
        siteId: projectName ? [projectName] : undefined,
        companyId: companyName?.length ? companyName : undefined,
        vendorId: vendorName?.length ? vendorName : undefined,
        invoiceId:
          invoiceId === null || invoiceId === undefined || invoiceId === ''
            ? undefined
            : invoiceId,
        invoiceNumber:
          invoiceNumber === null ||
          invoiceNumber === undefined ||
          invoiceNumber === ''
            ? undefined
            : invoiceNumber,
        status: status || undefined,
        ...(dateRange?.[0]
          ? { dateFrom: transformDateFormat(dateRange[0]) }
          : {}),
        ...(dateRange?.[1]
          ? { dateTo: transformDateFormat(dateRange[1]) }
          : {}),
        page: requestPage,
        pageSize: requestPageSize,
      };
    }
  );

export const PaymentRequestGetBaseResponseSchema = z.looseObject({
  id: uuidField,
  invoiceId: uuidField,
  siteId: uuidField,
  status: z.string(),
  requestedAmount: z.string(),
  approvedAmount: z.string().nullable(),
  reason: z.string().nullable(),
  invoice: z.looseObject({
    id: uuidField,
    invoiceNumber: z.string(),
    invoiceDate: onlyDateStringField,
    taxableAmount: z.string(),
    tdsAmount: z.string(),
    gstAmount: z.string(),
    totalAmount: z.string(),
  }),
  po: z.looseObject({
    poNumber: z.string(),
    poDate: onlyDateStringField,
    taxableAmount: z.string(),
    gstAmount: z.string(),
    totalAmount: z.string(),
  }),
  site: z.looseObject({
    name: z.string(),
    city: z.string(),
    state: z.string(),
    company: z.looseObject({
      name: z.string(),
    }),
  }),
  vendor: z.looseObject({
    name: z.string(),
  }),
});

export const PaymentRequestGetResponseSchema = z.looseObject({
  records: z.array(PaymentRequestGetBaseResponseSchema),
  totalRecords: z.number().int().nonnegative(),
});
