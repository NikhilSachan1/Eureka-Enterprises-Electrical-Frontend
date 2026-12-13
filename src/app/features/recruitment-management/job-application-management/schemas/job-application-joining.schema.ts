import * as z from 'zod';
import { uuidField } from '@shared/schemas';
import { JoiningViewSchema } from '@features/recruitment-shared/schemas/candidate-joining.schema';

/** GET job-applications/:id/joining: the letter, if sent, and what HR can do now. */
export const JobApplicationJoiningPanelSchema = z.looseObject({
  joining: JoiningViewSchema.nullable(),
  /** The accepted offer the letter comes from. */
  offerId: uuidField.nullable(),
  joiningDate: z.string().nullable(),
  canSend: z.boolean(),
  canMarkJoined: z.boolean(),
  /** The joining date is still ahead: the joining waits for it. */
  isBeforeJoiningDate: z.boolean(),
  /** The code the employee will get. */
  nextEmployeeId: z.string().nullable(),
  /** The employee type they join as: from the job's employment type and the offer's probation. */
  employeeType: z
    .looseObject({ value: z.string(), label: z.string() })
    .nullable()
    .optional(),
});

const optionalText = z
  .string()
  .nullable()
  .optional()
  .transform(text => (text?.trim() ? text.trim() : undefined));

/** POST joining/letter */
export const JobApplicationSendJoiningLetterRequestSchema = z
  .object({ note: optionalText })
  .strict();

/** POST joining/joined */
export const JobApplicationMarkJoinedRequestSchema = z
  .object({ note: optionalText })
  .strict();

export const JobApplicationMarkJoinedResponseSchema = z.looseObject({
  message: z.string(),
  userId: uuidField,
  employeeId: z.string(),
});

export const JobApplicationJoiningMessageResponseSchema = z.looseObject({
  message: z.string(),
});
