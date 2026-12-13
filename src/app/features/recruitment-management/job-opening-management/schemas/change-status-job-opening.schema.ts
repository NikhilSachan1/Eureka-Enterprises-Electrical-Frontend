import * as z from 'zod';
import { EJobOpeningStatus } from '../types/job-opening.enum';

export const JobOpeningChangeStatusRequestSchema = z
  .object({
    status: z.enum(EJobOpeningStatus),
  })
  .strict();

export const JobOpeningChangeStatusResponseSchema = z.looseObject({
  message: z.string(),
});
