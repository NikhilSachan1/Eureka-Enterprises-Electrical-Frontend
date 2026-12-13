import * as z from 'zod';
import { uuidField } from '@shared/schemas';
import {
  EInterviewMode,
  EInterviewRoundType,
  EInterviewStatus,
} from '../types/candidate-interview.enum';

/** A result, reschedule or cancel step with who did it and when. */
const InterviewStepSchema = z.looseObject({
  byName: z.string(),
  at: z.string(),
});

/** The details of a round that HR and the candidate both see. */
export const InterviewDetailsSchema = z.looseObject({
  id: uuidField,
  roundNumber: z.number().int().positive(),
  roundType: z.enum(EInterviewRoundType),
  status: z.enum(EInterviewStatus),
  scheduledAt: z.string(),
  durationMinutes: z.number().int().positive(),
  mode: z.enum(EInterviewMode),
  location: z.string().nullable(),
  meetingLink: z.string().nullable(),
  interviewerName: z.string(),
  candidateNote: z.string().nullable(),
});

/** One round on the candidate's application card: no rating or feedback. */
export const CandidateInterviewSchema = InterviewDetailsSchema.extend({
  /** When the round was scheduled; places it among skips. */
  createdAt: z.string().optional(),
  rescheduled: InterviewStepSchema.extend({ reason: z.string() }).nullable(),
  cancelled: z
    .looseObject({
      reason: z.string().nullable(),
      byName: z.string().nullable(),
      at: z.string(),
    })
    .nullable(),
  result: InterviewStepSchema.extend({
    note: z.string().nullable(),
  }).nullable(),
});
