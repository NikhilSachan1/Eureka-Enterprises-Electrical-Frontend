import * as z from 'zod';
import { uuidField } from '@shared/schemas';
import { ECandidateApplicationStatus } from '../types/candidate-application.enum';

/** The job an application is for; still sent after the job closes. */
export const CandidateApplicationJobSchema = z.looseObject({
  id: uuidField,
  title: z.string().min(1),
  designationLabel: z.string().nullable(),
  location: z.string().min(1),
  employmentType: z.string().min(1),
  isAcceptingApplications: z.boolean(),
});

export const CandidateApplicationSchema = z.looseObject({
  id: uuidField,
  status: z.enum(ECandidateApplicationStatus),
  appliedAt: z.string().min(1),
  statusChangedAt: z.string().min(1),
  withdrawnAt: z.string().nullable(),
  canWithdraw: z.boolean(),
  job: CandidateApplicationJobSchema,
});

export const CandidateApplicationSummarySchema = z.looseObject({
  applied: z.number().int().nonnegative(),
  inReview: z.number().int().nonnegative(),
  interviews: z.number().int().nonnegative(),
  offers: z.number().int().nonnegative(),
  active: z.number().int().nonnegative(),
});

/** GET career/applications. */
export const CandidateApplicationListResponseSchema = z.looseObject({
  records: z.array(CandidateApplicationSchema),
  summary: CandidateApplicationSummarySchema,
});

/** POST career/applications. */
export const CandidateApplyRequestSchema = z
  .object({ jobOpeningId: uuidField })
  .strict();

export const CandidateApplyResponseSchema = z.looseObject({
  message: z.string(),
  id: uuidField,
});

/** PATCH career/applications/:id/withdraw. */
export const CandidateWithdrawResponseSchema = z.looseObject({
  message: z.string(),
});
