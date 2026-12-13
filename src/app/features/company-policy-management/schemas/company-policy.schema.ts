import * as z from 'zod';
import { uuidField } from '@shared/schemas';

/** A policy as employees and candidates read it. */
export const CompanyPolicyViewSchema = z.looseObject({
  id: uuidField,
  title: z.string().min(1),
  content: z.string(),
  version: z.number().int().positive(),
  updatedAt: z.string().min(1),
  updatedByName: z.string().min(1),
});

export const CompanyPolicyListResponseSchema = z.array(CompanyPolicyViewSchema);

/** HR's row: hidden ones too, with position and who added it. */
export const CompanyPolicyManageSchema = z.looseObject({
  ...CompanyPolicyViewSchema.shape,
  sortOrder: z.number().int(),
  isActive: z.boolean(),
  createdAt: z.string().min(1),
  createdByName: z.string().min(1),
});

export const CompanyPolicyManageListResponseSchema = z.array(
  CompanyPolicyManageSchema
);

/** One saved version, newest first. */
export const CompanyPolicyVersionSchema = z.looseObject({
  id: uuidField,
  version: z.number().int().positive(),
  title: z.string().min(1),
  content: z.string(),
  note: z.string().nullable(),
  at: z.string().min(1),
  byName: z.string().min(1),
});

export const CompanyPolicyVersionListResponseSchema = z.array(
  CompanyPolicyVersionSchema
);

const optionalNote = z
  .string()
  .nullable()
  .optional()
  .transform(note => (note?.trim() ? note.trim() : undefined));

export const CompanyPolicyAddRequestSchema = z
  .object({
    title: z.string().trim().min(1),
    content: z.string().min(1),
  })
  .strict();

export const CompanyPolicyEditRequestSchema = z
  .object({
    title: z.string().trim().min(1),
    content: z.string().min(1),
    note: optionalNote,
  })
  .strict();

export const CompanyPolicyChangeStatusRequestSchema = z
  .object({ isActive: z.boolean() })
  .strict();

export const CompanyPolicyReorderRequestSchema = z
  .object({ ids: z.array(uuidField).min(1) })
  .strict();

export const CompanyPolicyMessageResponseSchema = z.looseObject({
  message: z.string(),
});

export const CompanyPolicyAddResponseSchema = z.looseObject({
  message: z.string(),
  id: uuidField,
});
