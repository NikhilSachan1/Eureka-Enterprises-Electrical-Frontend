import * as z from 'zod';
import { uuidField } from '@shared/schemas';
import { InterviewDetailsSchema } from '@features/recruitment-shared/schemas/candidate-interview.schema';
import {
  EInterviewMode,
  EInterviewResult,
  EInterviewRoundType,
  EInterviewStatus,
} from '@features/recruitment-shared/types/candidate-interview.enum';

const optionalText = z
  .string()
  .nullable()
  .optional()
  .transform(text => (text?.trim() ? text.trim() : undefined));

const requiredText = z.string().trim().min(1);

const ActionStepSchema = z.looseObject({
  byName: z.string(),
  at: z.string(),
});

/** GET job-applications/:id/interviews, one round with HR's feedback. */
export const JobApplicationInterviewSchema = InterviewDetailsSchema.extend({
  interviewerUserId: uuidField.nullable(),
  scheduledByName: z.string().nullable(),
  createdAt: z.string(),
  reschedules: z.array(
    ActionStepSchema.extend({
      reason: z.string(),
      previousScheduledAt: z.string(),
      scheduledAt: z.string(),
    })
  ),
  cancelledAt: z.string().nullable(),
  cancelledByName: z.string().nullable(),
  cancelReason: z.string().nullable(),
  completedAt: z.string().nullable(),
  rating: z.number().int().nullable(),
  feedback: z.string().nullable(),
  feedbackAt: z.string().nullable(),
  feedbackByName: z.string().nullable(),
  hold: ActionStepSchema.extend({ note: z.string() }).nullable(),
  result: ActionStepSchema.extend({ note: z.string().nullable() }).nullable(),
  /** HR's corrections of the result, oldest first. */
  resultChanges: z.array(
    ActionStepSchema.extend({
      from: z.enum(EInterviewStatus),
      to: z.enum(EInterviewStatus),
      reason: z.string(),
    })
  ),
  /** The latest round, passed or failed, on an open application. */
  canChangeResult: z.boolean(),
});

export const JobApplicationInterviewListResponseSchema = z.array(
  JobApplicationInterviewSchema
);

/** The details sent to schedule or reschedule a round. */
const InterviewDetailsRequestShape = {
  scheduledAt: z.string().min(1),
  durationMinutes: z.number().int().min(1),
  mode: z.enum(EInterviewMode),
  location: optionalText,
  meetingLink: optionalText,
  interviewerUserId: uuidField
    .nullable()
    .optional()
    .transform(id => id ?? undefined),
  interviewerName: optionalText,
  candidateNote: optionalText,
};

export const JobApplicationScheduleInterviewRequestSchema = z
  .object({
    roundType: z.enum(EInterviewRoundType),
    ...InterviewDetailsRequestShape,
  })
  .strict();

export const JobApplicationRescheduleInterviewRequestSchema = z
  .object({ ...InterviewDetailsRequestShape, reason: requiredText })
  .strict();

export const JobApplicationCancelInterviewRequestSchema = z
  .object({ reason: requiredText })
  .strict();

export const JobApplicationInterviewFeedbackRequestSchema = z
  .object({ rating: z.number().int().min(1).max(5), feedback: optionalText })
  .strict();

export const JobApplicationInterviewResultRequestSchema = z
  .object({ result: z.enum(EInterviewResult), note: optionalText })
  .strict();

export const JobApplicationChangeInterviewResultRequestSchema = z
  .object({
    result: z.enum(EInterviewResult),
    reason: z.string().trim().min(1),
  })
  .strict();

export const JobApplicationInterviewMessageResponseSchema = z.looseObject({
  message: z.string(),
});

/** Schedule / reschedule dialog. */
export const JobApplicationScheduleInterviewFormSchema = z.object({
  roundType: z.enum(EInterviewRoundType).nullable(),
  scheduledAt: z.date().nullable(),
  durationMinutes: z.number().nullable(),
  mode: z.enum(EInterviewMode).nullable(),
  location: z.string().nullable(),
  meetingLink: z.string().nullable(),
  isExternalInterviewer: z.boolean().nullable(),
  interviewerUserId: z.string().nullable(),
  interviewerName: z.string().nullable(),
  candidateNote: z.string().nullable(),
  reason: z.string().nullable(),
});

/** Cancel / feedback / result / change-result dialog. */
export const JobApplicationInterviewActionFormSchema = z.object({
  /** Only when changing a result. */
  result: z.enum(EInterviewResult).nullable(),
  /** A dropdown value, "1" to "5". */
  rating: z.string().nullable(),
  text: z.string().nullable(),
});
