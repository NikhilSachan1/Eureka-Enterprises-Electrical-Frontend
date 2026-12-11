import * as z from 'zod';
import { uuidField } from '@shared/schemas';
import { ECandidateApplicationStatus } from '../types/candidate-application.enum';
import { CandidateTestSummarySchema } from './candidate-test.schema';
import { CandidateInterviewSchema } from './candidate-interview.schema';
import { CandidateOfferSummarySchema } from './candidate-offer.schema';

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
  /** The latest test that was not cancelled. */
  test: CandidateTestSummarySchema.nullable(),
  /** Interview rounds in order, cancelled ones included. */
  interviews: z.array(CandidateInterviewSchema),
  /** The newest offer version, if any. */
  offer: CandidateOfferSummarySchema.nullable(),
  /** Notes written when the application was moved, newest first, with who and when. */
  hrMessages: z.array(
    z.looseObject({
      status: z.enum(ECandidateApplicationStatus),
      /** REJECTED when HR reopened the application. */
      fromStatus: z.enum(ECandidateApplicationStatus).nullable(),
      note: z.string(),
      byName: z.string(),
      at: z.string(),
    })
  ),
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
