import * as z from 'zod';
import { onlyDateStringField } from '@shared/schemas';

/** An archived employee joins again from this day. */
export const EmployeeRejoinRequestSchema = z
  .object({
    dateOfJoining: onlyDateStringField,
  })
  .strict();

export const EmployeeRejoinResponseSchema = z.looseObject({
  message: z.string().min(1),
});
