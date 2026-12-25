import * as z from 'zod';
import { AuditSchema, FilterSchema, uuidField } from '@shared/schemas';
import {
  EMcqActiveFilter,
  EMcqAnswerType,
  EMcqOptionLetter,
} from '../types/mcq-question.enum';
import { toMcqQuestionPayload } from '../utils/mcq-question.util';
import { EMcqLevel } from '@features/recruitment-shared/types/candidate-test.enum';

const { sortOrder, sortField, pageSize, page, search } = FilterSchema.shape;

// ---------- List ----------

export const McqQuestionGetRequestSchema = z
  .object({
    isActive: z.enum(EMcqActiveFilter).nullable().optional(),
    answerType: z.enum(EMcqAnswerType).nullable().optional(),
    level: z.enum(EMcqLevel).nullable().optional(),
    sortOrder,
    sortField,
    pageSize,
    page,
    search,
  })
  .strict()
  .transform(
    ({ isActive, answerType, level, sortField: _sortField, ...rest }) => ({
      ...rest,
      isActive: isActive ?? undefined,
      answerType: answerType ?? undefined,
      level: level ?? undefined,
    })
  );

export const McqQuestionBaseSchema = z.looseObject({
  id: uuidField,
  question: z.string().min(1),
  options: z.array(z.string()),
  correctIndexes: z.array(z.number().int().nonnegative()).min(1),
  /** Why the correct option is correct; shown with the answers after a test. */
  explanation: z.string().nullable().optional(),
  level: z.enum(EMcqLevel),
  isActive: z.boolean(),
});

export const McqQuestionGetBaseResponseSchema = z.looseObject({
  ...McqQuestionBaseSchema.shape,
  ...AuditSchema.shape,
});

export const McqQuestionGetResponseSchema = z.looseObject({
  records: z.array(McqQuestionGetBaseResponseSchema),
  totalRecords: z.number().int().nonnegative(),
});

// ---------- Add / edit ----------

const optionalOption = z.string().nullable().optional();

/** The form: four option boxes and the letters of the right ones (one or more). */
export const McqQuestionUpsertShapeSchema = z
  .object({
    question: z.string().trim().min(1),
    optionA: z.string().trim().min(1),
    optionB: z.string().trim().min(1),
    optionC: optionalOption,
    optionD: optionalOption,
    correctOptions: z.array(z.enum(EMcqOptionLetter)).min(1),
    explanation: z.string().nullable().optional(),
    level: z.enum(EMcqLevel),
  })
  .strict();

export const McqQuestionUpsertRequestSchema =
  McqQuestionUpsertShapeSchema.transform(toMcqQuestionPayload);

export const McqQuestionAddResponseSchema = z.looseObject({
  message: z.string(),
  id: uuidField,
});

export const McqQuestionMessageResponseSchema = z.looseObject({
  message: z.string(),
});

// ---------- Status ----------

export const McqQuestionChangeStatusRequestSchema = z
  .object({ isActive: z.boolean() })
  .strict();

// ---------- Import ----------

export const McqQuestionImportRequestSchema = z
  .object({ csv: z.string().min(1) })
  .strict();

export const McqQuestionImportResponseSchema = z.looseObject({
  message: z.string(),
  imported: z.number().int().nonnegative(),
  skipped: z.number().int().nonnegative(),
  errors: z.array(
    z.looseObject({ row: z.number().int(), message: z.string() })
  ),
});
