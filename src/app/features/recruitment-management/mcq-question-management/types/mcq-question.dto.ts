import * as z from 'zod';
import {
  McqQuestionAddResponseSchema,
  McqQuestionChangeStatusRequestSchema,
  McqQuestionGetBaseResponseSchema,
  McqQuestionGetRequestSchema,
  McqQuestionGetResponseSchema,
  McqQuestionImportRequestSchema,
  McqQuestionImportResponseSchema,
  McqQuestionMessageResponseSchema,
  McqQuestionUpsertRequestSchema,
} from '../schemas/mcq-question.schema';

export type IMcqQuestionGetFormDto = z.input<
  typeof McqQuestionGetRequestSchema
>;
export type IMcqQuestionGetResponseDto = z.infer<
  typeof McqQuestionGetResponseSchema
>;
export type IMcqQuestionGetBaseResponseDto = z.infer<
  typeof McqQuestionGetBaseResponseSchema
>;

/** Every field is in the form, so no key is optional (values may still be null). */
export type IMcqQuestionUpsertFormDto = Required<
  z.input<typeof McqQuestionUpsertRequestSchema>
>;
export type IMcqQuestionAddResponseDto = z.infer<
  typeof McqQuestionAddResponseSchema
>;
export type IMcqQuestionMessageResponseDto = z.infer<
  typeof McqQuestionMessageResponseSchema
>;

export type IMcqQuestionChangeStatusRequestDto = z.input<
  typeof McqQuestionChangeStatusRequestSchema
>;

export type IMcqQuestionImportRequestDto = z.input<
  typeof McqQuestionImportRequestSchema
>;
export type IMcqQuestionImportResponseDto = z.infer<
  typeof McqQuestionImportResponseSchema
>;
