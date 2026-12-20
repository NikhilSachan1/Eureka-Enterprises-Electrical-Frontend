import * as z from 'zod';
import { onlyDateStringField, uuidField } from '@shared/schemas';

/** Shown to anyone who scans the QR code; details are null once the employee has left. */
export const EmployeePublicIdCardGetResponseSchema = z.looseObject({
  id: uuidField,
  name: z.string(),
  employeeCode: z.string().nullable(),
  isActive: z.boolean(),
  designation: z.string().nullable(),
  dateOfJoining: onlyDateStringField.nullable(),
  hasPhoto: z.boolean(),
});

/** The card itself, for the employee or a holder of the ID card permission. */
export const EmployeeIdCardGetResponseSchema =
  EmployeePublicIdCardGetResponseSchema.extend({
    dateOfBirth: onlyDateStringField.nullable(),
    bloodGroup: z.string().nullable(),
  });
