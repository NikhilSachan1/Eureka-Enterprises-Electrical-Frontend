import * as z from 'zod';
import { FilterSchema, uuidField } from '@shared/schemas';
import { CandidateProfileResponseSchema } from '@features/career-portal/schemas/candidate-profile.schema';
import { ECandidateApplicationStatus } from '@features/career-portal/types/candidate-application.enum';
import { EApplicationActorType } from '../types/job-application.enum';

const { sortOrder, sortField, pageSize, page, search } = FilterSchema.shape;
const numberOrNull = z.number().nullable();

// ---------- List ----------

export const JobApplicationGetRequestSchema = z
  .object({
    status: z.enum(ECandidateApplicationStatus).nullable().optional(),
    jobOpeningId: uuidField.nullable().optional(),
    sortOrder,
    sortField,
    pageSize,
    page,
    search,
  })
  .strict()
  .transform(({ status, jobOpeningId, sortField: _sortField, ...rest }) => ({
    ...rest,
    status: status ?? undefined,
    jobOpeningId: jobOpeningId ?? undefined,
  }));

const JobApplicationCandidateSchema = z.looseObject({
  id: uuidField,
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  phone: z.string(),
});

export const JobApplicationGetBaseResponseSchema = z.looseObject({
  id: uuidField,
  status: z.enum(ECandidateApplicationStatus),
  appliedAt: z.string(),
  statusChangedAt: z.string(),
  candidate: JobApplicationCandidateSchema,
  job: z.looseObject({ id: uuidField, title: z.string() }),
  isFresher: z.boolean().nullable(),
  totalExperienceYears: numberOrNull,
  expectedCtc: numberOrNull,
  noticePeriodDays: numberOrNull,
  city: z.string().nullable(),
  state: z.string().nullable(),
});

export const JobApplicationGetResponseSchema = z.looseObject({
  records: z.array(JobApplicationGetBaseResponseSchema),
  totalRecords: z.number().int().nonnegative(),
});

export const JobApplicationJobOptionsResponseSchema = z.array(
  z.looseObject({
    id: uuidField,
    title: z.string(),
    applications: z.number().int().nonnegative(),
  })
);

// ---------- Detail ----------

export const JobApplicationEventSchema = z.looseObject({
  id: uuidField,
  fromStatus: z.enum(ECandidateApplicationStatus).nullable(),
  toStatus: z.enum(ECandidateApplicationStatus),
  note: z.string().nullable(),
  actorType: z.enum(EApplicationActorType),
  actorName: z.string(),
  createdAt: z.string(),
});

export const JobApplicationDetailResponseSchema = z.looseObject({
  id: uuidField,
  status: z.enum(ECandidateApplicationStatus),
  appliedAt: z.string(),
  statusChangedAt: z.string(),
  withdrawnAt: z.string().nullable(),
  candidate: JobApplicationCandidateSchema,
  job: z.looseObject({
    id: uuidField,
    title: z.string(),
    designationLabel: z.string().nullable(),
    location: z.string(),
    employmentType: z.string(),
    isAcceptingApplications: z.boolean(),
  }),
  /** The profile as the candidate sent it. */
  profile: CandidateProfileResponseSchema.omit({ completion: true }),
  allowedMoves: z.array(z.enum(ECandidateApplicationStatus)),
  history: z.array(JobApplicationEventSchema),
});

export const JobApplicationDocumentUrlResponseSchema = z.looseObject({
  url: z.string(),
});

// ---------- Change status ----------

export const JobApplicationChangeStatusRequestSchema = z
  .object({
    status: z.enum(ECandidateApplicationStatus),
    note: z
      .string()
      .nullable()
      .optional()
      .transform(note => (note?.trim() ? note.trim() : undefined)),
  })
  .strict();

export const JobApplicationChangeStatusResponseSchema = z.looseObject({
  message: z.string(),
});

/** The note field in the change-status dialog. */
export const JobApplicationChangeStatusFormSchema = z.object({
  note: z.string().nullable(),
});
