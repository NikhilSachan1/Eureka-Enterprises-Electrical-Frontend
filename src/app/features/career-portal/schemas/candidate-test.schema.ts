import * as z from 'zod';
import { uuidField } from '@shared/schemas';
import {
  ECandidateTestStatus,
  ECandidateAutoSubmitReason,
} from '../types/candidate-test.enum';

/** The test on an application card. */
export const CandidateTestSummarySchema = z.looseObject({
  id: uuidField,
  status: z.enum(ECandidateTestStatus),
  questionCount: z.number().int(),
  durationMinutes: z.number().int(),
  totalMarks: z.number().int(),
  score: z.number().int().nullable(),
  sentAt: z.string(),
  deadlineAt: z.string().nullable(),
  /** The note written when the test was passed, failed or cancelled, with who and when. */
  actionNote: z
    .looseObject({ note: z.string(), byName: z.string(), at: z.string() })
    .nullable(),
});

/** GET career/tests/:id, and the start and submit responses. */
export const CandidateTestReviewSchema = z.looseObject({
  id: z.string(),
  question: z.string(),
  options: z.array(z.string()),
  correctIndexes: z.array(z.number().int()),
  /** Empty when not answered. */
  chosenIndexes: z.array(z.number().int()),
  isCorrect: z.boolean(),
});

export const CandidateTestViewSchema = z.looseObject({
  ...CandidateTestSummarySchema.shape,
  jobTitle: z.string(),
  marksPerQuestion: z.number().int(),
  startedAt: z.string().nullable(),
  submittedAt: z.string().nullable(),
  isAutoSubmitted: z.boolean(),
  autoSubmitReason: z.enum(ECandidateAutoSubmitReason).nullable(),
  serverNow: z.string(),
  questions: z.array(
    z.looseObject({
      id: z.string(),
      question: z.string(),
      options: z.array(z.string()),
      isMultiple: z.boolean(),
    })
  ),
  /** Question id → chosen option indexes. */
  answers: z.record(z.string(), z.array(z.number().int())),
  answeredCount: z.number().int(),
  correctCount: z.number().int().nullable(),
  tabSwitchCount: z.number().int().nonnegative(),
  /** Leaving the tab this many times submits the test. */
  tabSwitchLimit: z.number().int().positive(),
  /** Once submitted: every question with the candidate's and the correct options. */
  review: z.array(CandidateTestReviewSchema),
});

export const CandidateTestAnswersRequestSchema = z
  .object({ answers: z.record(z.string(), z.array(z.number().int())) })
  .strict();

export const CandidateTestAwayResponseSchema = z.looseObject({
  tabSwitchCount: z.number().int().nonnegative(),
  /** Past the warnings: the test was submitted. */
  isSubmitted: z.boolean(),
});

export const CandidateTestAnswersResponseSchema = z.looseObject({
  answeredCount: z.number().int(),
});
