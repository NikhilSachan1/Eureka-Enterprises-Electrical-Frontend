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

const emptyToUndefined = (
  value: string | null | undefined
): string | undefined =>
  value === null || value === undefined || value === '' ? undefined : value;

export const AdvanceLossGetRequestSchema = z
  .object({
    projectName: uuidField.nullable().optional(),
    companyName: z.array(uuidField).nullable().optional(),
    /** The tab's side: PURCHASE = vendor loss, SALE = contractor advance retained. */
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
  .transform(data => ({
    siteId: data.projectName ? [data.projectName] : undefined,
    companyId: data.companyName?.length ? data.companyName : undefined,
    partyType: data.docType,
    contractorId: data.contractorName?.length ? data.contractorName : undefined,
    vendorId: data.vendorName?.length ? data.vendorName : undefined,
    approvalStatus: data.approvalStatus?.length
      ? data.approvalStatus
      : undefined,
    poNumber: emptyToUndefined(data.poNumber),
    ...(data.dateRange?.[0]
      ? { dateFrom: transformDateFormat(data.dateRange[0]) }
      : {}),
    ...(data.dateRange?.[1]
      ? { dateTo: transformDateFormat(data.dateRange[1]) }
      : {}),
    search: emptyToUndefined(data.search),
    page: data.page,
    pageSize: data.pageSize,
  }));

const PartySchema = z.looseObject({
  id: uuidField.optional(),
  name: z.string().optional(),
  city: z.string().nullable().optional(),
  state: z.string().nullable().optional(),
});

export const AdvanceLossGetBaseResponseSchema = z.looseObject({
  id: uuidField,
  advancePaymentId: uuidField,
  /** PURCHASE: vendor loss. SALE: contractor advance retained. */
  partyType: z.enum(EDocContext).optional(),
  contractorId: uuidField.nullable().optional(),
  poId: uuidField.nullable().optional(),
  siteId: uuidField.nullable().optional(),
  vendorId: uuidField.nullable().optional(),
  lossDate: z.string().nullable().optional(),
  amount: z.union([z.string(), z.number()]),
  fileKey: z.string().nullable().optional(),
  fileName: z.string().nullable().optional(),
  remarks: z.string().nullable().optional(),
  approvalStatus: z.string(),
  approvalAt: isoDateTimeField.nullable().optional(),
  rejectionReason: z.string().nullable().optional(),
  createdBy: uuidField.nullable().optional(),
  createdAt: isoDateTimeField.optional(),
  createdByUser: UserSchema.nullable().optional(),
  approvalByUser: makeFieldsNullable(UserSchema).nullable().optional(),
  advance: z
    .looseObject({
      id: uuidField,
      advanceNumber: z.string().nullable().optional(),
      advanceDate: z.string().nullable().optional(),
      amount: z.union([z.string(), z.number()]).nullable().optional(),
    })
    .nullable()
    .optional(),
  po: z
    .looseObject({
      id: uuidField,
      poNumber: z.string().nullable().optional(),
      poDate: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  site: PartySchema.nullable().optional(),
  company: PartySchema.nullable().optional(),
  vendor: PartySchema.nullable().optional(),
  contractor: PartySchema.nullable().optional(),
});

export const AdvanceLossGetResponseSchema = z.looseObject({
  records: z.array(AdvanceLossGetBaseResponseSchema),
  totalRecords: z.number().int().nonnegative(),
});
