import * as z from 'zod';
import { FilterSchema, uuidField } from '@shared/schemas';
import { CandidateProfileResponseSchema } from '@features/recruitment-shared/schemas/candidate-profile.schema';
import { OfferTermChangeSchema } from '@features/recruitment-shared/schemas/candidate-offer.schema';
import { ECandidateApplicationStatus } from '@features/recruitment-shared/types/candidate-application.enum';
import {
  ECandidateAutoSubmitReason,
  ECandidateTestStatus,
} from '@features/recruitment-shared/types/candidate-test.enum';
import {
  EInterviewMode,
  EInterviewRoundType,
  EInterviewStatus,
} from '@features/recruitment-shared/types/candidate-interview.enum';
import {
  EApplicationActorType,
  EApplicationHistoryKind,
  EJobApplicationSkipStage,
} from '../types/job-application.enum';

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
  testStatus: z.enum(ECandidateTestStatus).nullable(),
  previousStatus: z.enum(ECandidateApplicationStatus).nullable().optional(),
  /** The latest round that was not cancelled. */
  interviewStatus: z.enum(EInterviewStatus).nullable().optional(),
  interviewRound: z.number().int().nullable().optional(),
  interviewScheduledAt: z.string().nullable().optional(),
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

/** The test behind a history row. */
export const JobApplicationHistoryTestSchema = z.looseObject({
  number: z.number().int().positive(),
  questionCount: z.number().int(),
  durationMinutes: z.number().int(),
  totalMarks: z.number().int(),
  passMarks: z.number().int(),
  score: z.number().int().nullable(),
  autoSubmitReason: z.enum(ECandidateAutoSubmitReason).nullable(),
  tabSwitchCount: z.number().int().nonnegative(),
});

/** The interview round behind a history row. */
export const JobApplicationHistoryInterviewSchema = z.looseObject({
  roundNumber: z.number().int().positive(),
  roundType: z.enum(EInterviewRoundType),
  mode: z.enum(EInterviewMode),
  durationMinutes: z.number().int(),
  interviewerName: z.string(),
  scheduledAt: z.string(),
  previousScheduledAt: z.string().nullable(),
  rating: z.number().int().nullable(),
});

/** What an offer step in the history needs: the version and the money. */
export const JobApplicationHistoryOfferSchema = z.looseObject({
  version: z.number().int(),
  grossSalary: z.number(),
  annualCtc: z.number(),
  joiningDate: z.string(),
  counterGross: z.number().nullable(),
  counterJoiningDate: z.string().nullable(),
  counterNoticePeriodDays: z.number().int().nullable().optional(),
  /** Only for a change of terms. */
  changes: z.array(OfferTermChangeSchema).default([]),
});

export const JobApplicationEventSchema = z.looseObject({
  /** A uuid for status changes; "<test id>:<step>" for test steps. */
  id: z.string(),
  kind: z.enum(EApplicationHistoryKind),
  fromStatus: z.enum(ECandidateApplicationStatus).nullable(),
  /** Null for test steps. */
  toStatus: z.enum(ECandidateApplicationStatus).nullable(),
  note: z.string().nullable(),
  actorType: z.enum(EApplicationActorType),
  actorName: z.string(),
  createdAt: z.string(),
  test: JobApplicationHistoryTestSchema.nullable(),
  /** Only for interview steps. */
  interview: JobApplicationHistoryInterviewSchema.nullable(),
  /** Only for offer steps. */
  offer: JobApplicationHistoryOfferSchema.nullable().optional(),
  /** Only for joining steps. */
  joining: z
    .looseObject({
      issueNumber: z.number(),
      refNumber: z.string(),
      employeeId: z.string().nullable(),
    })
    .nullable()
    .optional(),
  /** Only for a corrected test or interview result: the raw statuses. */
  resultChange: z.looseObject({ from: z.string(), to: z.string() }).nullable(),
});

/** A skipped MCQ test or interviews: why, who and when. */
export const JobApplicationSkipSchema = z.looseObject({
  id: uuidField,
  stage: z.enum(EJobApplicationSkipStage),
  reason: z.string(),
  byName: z.string(),
  at: z.string(),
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
    designation: z.string().nullable().optional(),
    designationLabel: z.string().nullable(),
    location: z.string(),
    employmentType: z.string(),
    isAcceptingApplications: z.boolean(),
  }),
  /** The profile as the candidate sent it. */
  profile: CandidateProfileResponseSchema.omit({ completion: true }),
  allowedMoves: z.array(z.enum(ECandidateApplicationStatus)),
  history: z.array(JobApplicationEventSchema),
  /** Newest first. */
  skips: z.array(JobApplicationSkipSchema).default([]),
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

// ---------- Reopen ----------

export const JobApplicationReopenRequestSchema = z
  .object({ reason: z.string().trim().min(1) })
  .strict();

export const JobApplicationReopenResponseSchema = z.looseObject({
  message: z.string(),
  status: z.enum(ECandidateApplicationStatus),
});

// ---------- Skip a stage ----------

export const JobApplicationSkipRequestSchema = z
  .object({
    stage: z.enum(EJobApplicationSkipStage),
    reason: z.string().trim().min(1),
  })
  .strict();

export const JobApplicationSkipResponseSchema = z.looseObject({
  message: z.string(),
});

/** The note field in the change-status dialog. */
export const JobApplicationChangeStatusFormSchema = z.object({
  note: z.string().nullable(),
});
