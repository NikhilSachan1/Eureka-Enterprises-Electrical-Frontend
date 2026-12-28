import * as z from 'zod';
import { dateField, FilterSchema, uuidField } from '@shared/schemas';
import { transformDateFormat } from '@shared/utility';
import {
  EInvoiceLedgerQuarter,
  EInvoiceLedgerSide,
} from '../types/invoice-ledger.enum';
import { ETdsLedgerStatus } from '../types/tds-ledger.enum';

const { sortOrder, sortField, pageSize, page, search } = FilterSchema.shape;

/**
 * Filter form + table state → TDS ledger query. Same filters as the party ledger, with the TDS
 * status in place of the payment status. `partyType` only decides whether the party filter is
 * sent as contractorId or vendorId; the side itself is the endpoint.
 */
export const TdsLedgerGetRequestSchema = z
  .object({
    partyType: z.enum(EInvoiceLedgerSide),
    projectName: z.array(uuidField).nullable().optional(),
    companyName: z.array(uuidField).nullable().optional(),
    partyName: z.array(uuidField).nullable().optional(),
    financialYear: z.string().nullable().optional(),
    quarter: z.array(z.enum(EInvoiceLedgerQuarter)).nullable().optional(),
    tdsStatus: z.array(z.enum(ETdsLedgerStatus)).nullable().optional(),
    dateRange: z.array(dateField).nullable().optional(),
    sortOrder,
    sortField,
    pageSize,
    page,
    search,
  })
  .strict()
  .transform(
    ({
      partyType,
      projectName,
      companyName,
      partyName,
      dateRange,
      financialYear,
      tdsStatus,
      ...rest
    }) => {
      const [start, end] = dateRange ?? [];
      const isContractor = partyType === EInvoiceLedgerSide.CONTRACTOR;
      return {
        ...rest,
        siteId: projectName ?? undefined,
        companyId: companyName ?? undefined,
        contractorId: isContractor ? (partyName ?? undefined) : undefined,
        vendorId: isContractor ? undefined : (partyName ?? undefined),
        financialYear: financialYear ?? undefined,
        tdsStatus: tdsStatus ?? undefined,
        dateFrom: start ? transformDateFormat(start) : undefined,
        dateTo: end ? transformDateFormat(end) : undefined,
      };
    }
  );

export const TdsLedgerRecordSchema = z.looseObject({
  id: uuidField,
  invoiceId: uuidField,
  invoiceNumber: z.string().nullable(),
  invoiceDate: z.string().nullable(),
  siteId: uuidField,
  siteName: z.string().nullable(),
  siteCity: z.string().nullable(),
  siteState: z.string().nullable(),
  companyName: z.string().nullable(),
  partyName: z.string().nullable(),
  taxableAmount: z.number(),
  tdsPercentage: z.number().nullable(),
  tdsAmount: z.number(),
  status: z.enum(ETdsLedgerStatus),
  depositedOn: z.string().nullable(),
  challanUtr: z.string().nullable(),
  isVerified: z.boolean(),
  verifiedAt: z.string().nullable(),
});

export const TdsLedgerTotalsSchema = z.looseObject({
  entries: z.number(),
  taxableAmount: z.number(),
  tdsAmount: z.number(),
  pendingAmount: z.number(),
  depositedAmount: z.number(),
  verifiedAmount: z.number(),
});

export const TdsLedgerGetResponseSchema = z.looseObject({
  from: z.string().nullable(),
  to: z.string().nullable(),
  totalRecords: z.number(),
  totals: TdsLedgerTotalsSchema,
  records: z.array(TdsLedgerRecordSchema),
});
