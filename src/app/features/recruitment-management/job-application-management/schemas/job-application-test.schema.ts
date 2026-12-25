import * as z from 'zod';
import { uuidField } from '@shared/schemas';
import {
  ECandidateTestStatus,
  ETestDecision,
  ECandidateAutoSubmitReason,
} from '@features/recruitment-shared/types/candidate-test.enum';

const optionalNote = z
  .string()
  .nullable()
  .optional()
  .transform(note => (note?.trim() ? note.trim() : undefined));

export const JobApplicationTestReviewSchema = z.looseObject({
  id: z.string(),
  question: z.string(),
  options: z.array(z.string()),
  correctIndexes: z.array(z.number().int()),
  /** Empty when not answered. */
  chosenIndexes: z.array(z.number().int()),
  isCorrect: z.boolean(),
  /** Why the answer is correct, when the question has one. */
  explanation: z.string().nullable().optional(),
});

/** GET job-applications/:id/tests, one item. */
export const JobApplicationTestSchema = z.looseObject({
  id: uuidField,
  status: z.enum(ECandidateTestStatus),
  questionCount: z.number().int(),
  marksPerQuestion: z.number().int(),
  totalMarks: z.number().int(),
  passMarks: z.number().int(),
  durationMinutes: z.number().int(),
  sentAt: z.string(),
  startedAt: z.string().nullable(),
  deadlineAt: z.string().nullable(),
  submittedAt: z.string().nullable(),
  isAutoSubmitted: z.boolean(),
  autoSubmitReason: z.enum(ECandidateAutoSubmitReason).nullable(),
  tabSwitchCount: z.number().int().nonnegative(),
  answeredCount: z.number().int(),
  correctCount: z.number().int().nullable(),
  score: z.number().int().nullable(),
  decidedAt: z.string().nullable(),
  decidedByName: z.string().nullable(),
  sentByName: z.string().nullable(),
  note: z.string().nullable(),
  cancelledAt: z.string().nullable(),
  /** HR's corrections of the pass or fail, oldest first. */
  resultChanges: z.array(
    z.looseObject({
      at: z.string(),
      byName: z.string(),
      from: z.enum(ECandidateTestStatus),
      to: z.enum(ECandidateTestStatus),
      reason: z.string(),
    })
  ),
  /** The latest test, passed or failed, on an open application. */
  canChangeResult: z.boolean(),
  review: z.array(JobApplicationTestReviewSchema),
});

export const JobApplicationTestListResponseSchema = z.array(
  JobApplicationTestSchema
);

/** GET mcq/questions/bank-size. */
export const JobApplicationBankSizeResponseSchema = z.looseObject({
  activeQuestionCount: z.number().int().nonnegative(),
  singleCount: z.number().int().nonnegative(),
  multipleCount: z.number().int().nonnegative(),
});

export const JobApplicationSendTestRequestSchema = z
  .object({
    questionCount: z.number().int().min(1),
    marksPerQuestion: z.number().int().min(1),
    passMarks: z.number().int().min(0),
    durationMinutes: z.number().int().min(1),
  })
  .strict();

export const JobApplicationDecideTestRequestSchema = z
  .object({ decision: z.enum(ETestDecision), note: optionalNote })
  .strict();

export const JobApplicationCancelTestRequestSchema = z
  .object({ note: optionalNote })
  .strict();

export const JobApplicationChangeTestResultRequestSchema = z
  .object({ decision: z.enum(ETestDecision), reason: z.string().trim().min(1) })
  .strict();

export const JobApplicationTestMessageResponseSchema = z.looseObject({
  message: z.string(),
});

/** Send-test dialog. */
export const JobApplicationSendTestFormSchema = z.object({
  questionCount: z.number().nullable(),
  marksPerQuestion: z.number().nullable(),
  passMarks: z.number().nullable(),
  durationMinutes: z.number().nullable(),
});

/** Pass / fail / cancel dialog. */
export const JobApplicationTestActionFormSchema = z.object({
  note: z.string().nullable(),
});
