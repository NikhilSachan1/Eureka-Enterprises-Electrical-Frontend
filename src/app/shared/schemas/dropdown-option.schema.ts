import * as z from 'zod';
import { EDropdownOptionKind } from '@shared/types';

export const DropdownOptionAddRequestSchema = z.object({
  kind: z.enum(EDropdownOptionKind),
  label: z.string().trim().min(2).max(80),
  state: z.string().trim().min(1).optional(),
});

export const DropdownOptionAddResponseSchema = z.looseObject({
  message: z.string(),
  kind: z.enum(EDropdownOptionKind),
  label: z.string(),
  value: z.string(),
  isNew: z.boolean(),
});
