import {
  AuditSchema,
  dateField,
  FilterSchema,
  UserSchema,
  uuidField,
} from '@shared/schemas';
import * as z from 'zod';
import { AssetDetailGetBaseResponseSchema } from './get-asset-detail.schema';
import { makeFieldsNullable, transformDateFormat } from '@shared/utility';
import { AssetBaseDocumentsSchema } from './base-asset.schema';

const { createdAt, updatedAt, createdBy } = AuditSchema.shape;
const { id, name, assetId, model, serialNumber, category, status } =
  AssetDetailGetBaseResponseSchema.shape;

export const AssetEventHistoryGetRequestSchema = z
  .object({
    ...FilterSchema.shape,
    assetName: z.string().optional(),
    assetEventTypes: z.array(z.string()).min(1).optional(),
    assetFromEmployeeName: z.string().optional(),
    assetToEmployeeName: z.string().optional(),
    assetEventDate: z.array(dateField).min(1).optional(),
  })
  .strict()
  .transform(
    ({
      assetName: _assetName,
      assetEventDate: dateRange,
      assetFromEmployeeName,
      assetToEmployeeName,
      assetEventTypes,
      ...rest
    }) => {
      const [start, end] = dateRange ?? [];
      return {
        ...rest,
        fromUser: assetFromEmployeeName,
        toUser: assetToEmployeeName,
        eventTypes: assetEventTypes,
        startDate: transformDateFormat(start),
        endDate: transformDateFormat(end),
      };
    }
  );

export const AssetEventHistoryGetStatsResponseSchema = z.looseObject({
  total: z.number().int().nonnegative(),
  byEventType: z.object({
    ASSET_ADDED: z.number().int().nonnegative(),
    AVAILABLE: z.number().int().nonnegative(),
    ASSIGNED: z.number().int().nonnegative(),
    DEALLOCATED: z.number().int().nonnegative(),
    UNDER_MAINTENANCE: z.number().int().nonnegative(),
    CALIBRATED: z.number().int().nonnegative(),
    DAMAGED: z.number().int().nonnegative(),
    RETIRED: z.number().int().nonnegative(),
    UPDATED: z.number().int().nonnegative(),
    HANDOVER_INITIATED: z.number().int().nonnegative(),
    HANDOVER_ACCEPTED: z.number().int().nonnegative(),
    HANDOVER_REJECTED: z.number().int().nonnegative(),
    HANDOVER_CANCELLED: z.number().int().nonnegative(),
    // Optional until every backend environment sends the return-to-office counts.
    RETURN_INITIATED: z.number().int().nonnegative().optional(),
    RETURN_ACCEPTED: z.number().int().nonnegative().optional(),
    RETURN_REJECTED: z.number().int().nonnegative().optional(),
    RETURN_CANCELLED: z.number().int().nonnegative().optional(),
    LOST: z.number().int().nonnegative(),
    RECOVERED: z.number().int().nonnegative(),
    // Optional until every backend environment sends the repair / external-party counts.
    SENT_FOR_REPAIR: z.number().int().nonnegative().optional(),
    REPAIR_RETURNED: z.number().int().nonnegative().optional(),
    EXTERNAL_HANDOVER: z.number().int().nonnegative().optional(),
    EXTERNAL_RETURNED: z.number().int().nonnegative().optional(),
  }),
});

export const AssetEventHistoryGetBaseResponseObjectSchema = z.looseObject({
  id: uuidField,
  assetMasterId: uuidField,
  eventType: z.string().min(1),
  fromUserId: uuidField.nullable(),
  toUserId: uuidField.nullable(),
  createdAt,
  updatedAt,
  createdById: createdBy,
  createdByUser: UserSchema,
  fromUserDetails: makeFieldsNullable(UserSchema).nullable(),
  toUserDetails: makeFieldsNullable(UserSchema).nullable(),
  metadata: z
    .object({
      reason: z.string().nullable().optional(),
      remark: z.string().nullable().optional(),
      // RECOVERED events
      notes: z.string().nullable().optional(),
      refundedAmount: z.union([z.string(), z.number()]).nullable().optional(),
      // LOST events
      recoveryAmount: z.union([z.string(), z.number()]).nullable().optional(),
      // SENT_FOR_REPAIR events
      repairCompany: z.string().nullable().optional(),
      state: z.string().nullable().optional(),
      city: z.string().nullable().optional(),
      issueDescription: z.string().nullable().optional(),
      // EXTERNAL_HANDOVER events
      recipientName: z.string().nullable().optional(),
      recipientContact: z.string().nullable().optional(),
      companyName: z.string().nullable().optional(),
    })
    .transform(metadata => ({
      reason: metadata.reason?.trim()
        ? metadata.reason
        : (metadata.issueDescription ??
          metadata.remark ??
          metadata.notes ??
          null),
      recoveryAmount: metadata.recoveryAmount,
      refundedAmount: metadata.refundedAmount,
      repairCompany: metadata.repairCompany ?? null,
      state: metadata.state ?? null,
      city: metadata.city ?? null,
      recipientName: metadata.recipientName ?? null,
      recipientContact: metadata.recipientContact ?? null,
      companyName: metadata.companyName ?? null,
    }))
    .nullable(),
  assetFiles: z.array(makeFieldsNullable(AssetBaseDocumentsSchema)),
  asset: z.object({
    id,
    assetId,
    name,
    model,
    serialNumber,
    category,
    status,
  }),
});

export const AssetEventHistoryGetBaseResponseSchema =
  AssetEventHistoryGetBaseResponseObjectSchema.transform(
    ({ assetFiles, ...rest }) => ({
      ...rest,
      documentKeys: assetFiles.map(file => file.fileKey),
    })
  );

export const AssetEventHistoryGetResponseSchema = z.looseObject({
  records: z.array(AssetEventHistoryGetBaseResponseSchema),
  stats: AssetEventHistoryGetStatsResponseSchema,
  totalRecords: z.number().int().nonnegative(),
});
