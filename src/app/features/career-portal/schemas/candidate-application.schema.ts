import * as z from 'zod';
import { uuidField } from '@shared/schemas';
import {
  ECandidateApplicationStatus,
  ECareerActorType,
  ECareerSkipStage,
} from '@features/recruitment-shared/types/candidate-application.enum';
import { CandidateTestSummarySchema } from './candidate-test.schema';
import { CandidateInterviewSchema } from '@features/recruitment-shared/schemas/candidate-interview.schema';
import { CandidateOfferSummarySchema } from '@features/recruitment-shared/schemas/candidate-offer.schema';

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
  /** Every test sent, cancelled ones included, newest first. */
  tests: z.array(CandidateTestSummarySchema).default([]),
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
  /** Every status change, oldest first; byName is empty when the system made it. */
  timeline: z
    .array(
      z.looseObject({
        fromStatus: z.enum(ECandidateApplicationStatus).nullable(),
        status: z.enum(ECandidateApplicationStatus),
        actorType: z.enum(ECareerActorType),
        byName: z.string(),
        at: z.string(),
      })
    )
    .default([]),
  /** HR skipped the MCQ test or the interviews, oldest first. isActive: the stage is skipped now. */
  skips: z
    .array(
      z.looseObject({
        stage: z.enum(ECareerSkipStage),
        isActive: z.boolean(),
        reason: z.string(),
        byName: z.string(),
        at: z.string(),
      })
    )
    .default([]),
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
