import * as z from 'zod';
import { FilterSchema, uuidField } from '@shared/schemas';
import { OwnSettlementSchema } from '@features/final-settlement-management/schemas/final-settlement.schema';
import {
  EExitType,
  EResignationEventKind,
  EResignationNoticeSource,
  EResignationReason,
  EResignationStatus,
  EShortNoticeAction,
} from '../types/resignation.enum';

const { sortOrder, sortField, pageSize, page, search } = FilterSchema.shape;

const optionalText = z
  .string()
  .nullable()
  .optional()
  .transform(text => (text?.trim() ? text.trim() : undefined));

const requiredText = z.string().trim().min(1);

// ---------- Responses ----------

const ResignationEventSchema = z.looseObject({
  kind: z.enum(EResignationEventKind),
  at: z.string(),
  note: z.string().nullable(),
  /** The last working day after this step, where the step sets one. */
  lastWorkingDate: z.string().nullable(),
  actorName: z.string(),
  isEmployee: z.boolean(),
});

export const ResignationSchema = z.looseObject({
  id: uuidField,
  type: z.enum(EExitType),
  status: z.enum(EResignationStatus),
  /** Null for a termination. */
  reason: z.enum(EResignationReason).nullable(),
  note: z.string(),
  submittedOn: z.string(),
  requestedLastDate: z.string(),
  noticeDays: z.number().int().nonnegative(),
  noticeEndDate: z.string(),
  lastWorkingDate: z.string().nullable(),
  shortNoticeDays: z.number().int().nonnegative(),
  shortNoticeAction: z.enum(EShortNoticeAction).nullable(),
  hasLetter: z.boolean(),
  events: z.array(ResignationEventSchema),
});

const ResignationEmployeeSchema = z.looseObject({
  id: uuidField,
  name: z.string(),
  employeeCode: z.string().nullable(),
  designation: z.string().nullable(),
  isActive: z.boolean(),
});

/** HR's row: the resignation, whose it is, and what HR can do now. */
export const ResignationGetBaseResponseSchema = z.looseObject({
  ...ResignationSchema.shape,
  employee: ResignationEmployeeSchema,
  canDecide: z.boolean(),
  canChange: z.boolean(),
  /** The settlement is approved or paid. */
  isSettled: z.boolean(),
});

export const ResignationGetResponseSchema = z.looseObject({
  records: z.array(ResignationGetBaseResponseSchema),
  totalRecords: z.number().int().nonnegative(),
});

/** GET resignations/me. */
export const MyResignationResponseSchema = z.looseObject({
  current: ResignationSchema.nullable(),
  past: z.array(ResignationSchema),
  canSubmit: z.boolean(),
  canWithdraw: z.boolean(),
  notice: z.looseObject({
    days: z.number().int().nonnegative(),
    source: z.enum(EResignationNoticeSource),
  }),
  today: z.string(),
  noticeEndDate: z.string(),
  /** The full and final, once the resignation is accepted. */
  settlement: OwnSettlementSchema.nullable(),
});

export const ResignationMessageResponseSchema = z.looseObject({
  message: z.string(),
  /** Why the settlement draft is not ready. */
  warning: z.string().nullable().optional(),
});

export const ResignationLetterResponseSchema = z.looseObject({
  url: z.string().min(1),
});

// ---------- Requests ----------

export const ResignationGetRequestSchema = z
  .object({
    status: z.enum(EResignationStatus).nullable().optional(),
    type: z.enum(EExitType).nullable().optional(),
    sortOrder,
    sortField,
    pageSize,
    page,
    search,
  })
  .strict()
  .transform(({ status, type, ...rest }) => ({
    ...rest,
    status: status ?? undefined,
    type: type ?? undefined,
  }));

/** GET resignations/candidates. */
export const ExitCandidateListSchema = z.array(
  z.looseObject({
    id: uuidField,
    name: z.string(),
    employeeCode: z.string().nullable(),
  })
);

/** HR, for a resignation given outside the app. */
export const RecordResignationRequestSchema = z
  .object({
    userId: uuidField,
    reason: z.enum(EResignationReason),
    note: requiredText,
    submittedOn: requiredText,
    requestedLastDate: z.string().optional(),
  })
  .strict();

export const TerminateEmployeeRequestSchema = z
  .object({
    userId: uuidField,
    lastWorkingDate: requiredText,
    reason: requiredText,
  })
  .strict();

export const ResignationSubmitRequestSchema = z
  .object({
    reason: z.enum(EResignationReason),
    note: requiredText,
    requestedLastDate: requiredText,
  })
  .strict();

/** POST resignations/:id/accept and /change. */
export const ResignationTermsRequestSchema = z
  .object({
    lastWorkingDate: requiredText,
    noticeDays: z.number().int().nonnegative(),
    shortNoticeAction: z.enum(EShortNoticeAction).optional(),
    note: optionalText,
  })
  .strict();

export const ResignationReasonRequestSchema = z
  .object({ reason: requiredText })
  .strict();

export const ResignationWithdrawRequestSchema = z
  .object({ note: optionalText })
  .strict();
