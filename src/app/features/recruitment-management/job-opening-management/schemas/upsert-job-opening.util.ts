import * as z from 'zod';
import { transformDateFormat } from '@shared/utility';
import { JobOpeningUpsertShapeSchema } from './base-job-opening.schema';
import { IJobOpeningPayload } from '../types/job-opening.interface';

const textOrNull = (value?: string | null): string | null =>
  value?.trim() ? value.trim() : null;

/**
 * Form → API body. Empty optional fields go as null so an edit can clear them;
 * columns that cannot be null get their defaults instead.
 */
export const toJobOpeningPayload = (
  data: z.output<typeof JobOpeningUpsertShapeSchema>
): IJobOpeningPayload => ({
  title: data.title,
  designation: textOrNull(data.designation),
  location: data.location,
  employmentType: data.employmentType,
  experienceMinYears: data.experienceMinYears ?? 0,
  experienceMaxYears: data.experienceMaxYears ?? null,
  salaryMin: data.salaryMin ?? null,
  salaryMax: data.salaryMax ?? null,
  showSalary: data.showSalary ?? false,
  openings: data.openings ?? 1,
  qualifications: data.qualifications ?? [],
  skills: (data.skills ?? []).map(skill => skill.trim()).filter(Boolean),
  applicationDeadline: data.applicationDeadline
    ? transformDateFormat(data.applicationDeadline)
    : null,
  description: data.description,
  responsibilities: textOrNull(data.responsibilities),
  requirements: textOrNull(data.requirements),
});
