import * as z from 'zod';
import { fileField } from '@shared/schemas';
import { AssetBaseSchema } from './base-asset.schema';

const { id } = AssetBaseSchema.shape;

const optionalText = z.string().trim().nullable().optional();

/**
 * POST assets/action (multipart) for sending an asset for repair or to an external party, and
 * marking it back. Each action fills only its own fields; the backend checks them per event.
 * The details travel as the event's `metadata`.
 */
export const OffsiteAssetRequestSchema = z
  .object({
    assetId: id,
    actionType: z.string().min(1),
    // Sent for repair
    repairCompany: optionalText,
    state: optionalText,
    city: optionalText,
    issueDescription: optionalText,
    // External handover
    recipientName: optionalText,
    recipientContact: optionalText,
    companyName: optionalText,
    // Any of the four
    remark: optionalText,
    assetImages: z.array(fileField).nullable().optional(),
  })
  .strict()
  .transform(({ assetId, actionType, assetImages, ...details }) => ({
    assetId,
    action: actionType,
    assetFiles: assetImages ?? null,
    // Only the filled fields, so each event stores just its own details.
    metadata: Object.fromEntries(
      Object.entries(details).filter(([, value]) => !!value)
    ),
  }));
