import * as z from 'zod';
import { JobOpeningUpsertShapeSchema } from './base-job-opening.schema';
import { toJobOpeningPayload } from './upsert-job-opening.util';

export const JobOpeningEditRequestSchema =
  JobOpeningUpsertShapeSchema.transform(toJobOpeningPayload);

export const JobOpeningEditResponseSchema = z.looseObject({
  message: z.string(),
});
