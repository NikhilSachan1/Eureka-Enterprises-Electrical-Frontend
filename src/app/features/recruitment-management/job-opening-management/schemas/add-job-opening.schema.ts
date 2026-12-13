import * as z from 'zod';
import { JobOpeningUpsertShapeSchema } from './base-job-opening.schema';
import { toJobOpeningPayload } from './upsert-job-opening.util';

export const JobOpeningAddRequestSchema =
  JobOpeningUpsertShapeSchema.transform(toJobOpeningPayload);

export const JobOpeningAddResponseSchema = z.looseObject({
  message: z.string(),
  id: z.string(),
});
