import * as z from 'zod';
import {
  OfferEventSchema,
  OfferTermsSchema,
} from '@features/career-portal/schemas/candidate-offer.schema';

/** GET job-applications/:id/offers — one version with its steps and what HR can do. */
export const JobApplicationOfferSchema = OfferTermsSchema.extend({
  events: z.array(OfferEventSchema),
  canRevise: z.boolean(),
  canWithdraw: z.boolean(),
  canKeep: z.boolean(),
});

export const JobApplicationOfferListResponseSchema = z.array(
  JobApplicationOfferSchema
);

const optionalText = z
  .string()
  .nullable()
  .optional()
  .transform(text => (text?.trim() ? text.trim() : undefined));

/** POST offers and POST offers/:id/revise. Salary is monthly. */
export const JobApplicationSendOfferRequestSchema = z
  .object({
    designation: z.string().trim().min(1),
    workLocation: optionalText,
    joiningDate: z.string().min(1),
    validUntil: z.string().min(1),
    isProbation: z.boolean(),
    probationMonths: z.number().int().positive().optional(),
    probationNoticeDays: z.number().int().nonnegative().optional(),
    noticePeriodDays: z.number().int().nonnegative(),
    basicSalary: z.number().nonnegative(),
    hra: z.number().nonnegative(),
    specialAllowance: z.number().nonnegative(),
    pfApplicable: z.boolean(),
    terms: optionalText,
    note: optionalText,
  })
  .strict();

/** Keep after a counter, or withdraw. */
export const JobApplicationOfferReasonRequestSchema = z
  .object({ reason: z.string().trim().min(1) })
  .strict();

export const JobApplicationOfferMessageResponseSchema = z.looseObject({
  message: z.string(),
});
