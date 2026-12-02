import * as z from 'zod';
import { isoDateTimeField, uuidField } from '@shared/schemas';

const PayslipTimelineActorSchema = z
  .looseObject({
    id: uuidField,
    firstName: z.string(),
    lastName: z.string().nullable().optional(),
  })
  .nullable()
  .optional();

export const PayslipTimelineLogSchema = z.looseObject({
  id: uuidField,
  payrollId: uuidField,
  action: z.string(),
  fromStatus: z.string().nullable(),
  toStatus: z.string().nullable(),
  remarks: z.string().nullable(),
  /** Edited fields: value before and after. */
  changes: z
    .record(
      z.string(),
      z.looseObject({ from: z.coerce.number(), to: z.coerce.number() })
    )
    .nullable(),
  createdBy: uuidField.nullable(),
  createdAt: isoDateTimeField,
  createdByUser: PayslipTimelineActorSchema,
});

export const PayslipTimelineGetResponseSchema = z.array(
  PayslipTimelineLogSchema
);
