import * as z from 'zod';
import {
  JobOpeningAddRequestSchema,
  JobOpeningAddResponseSchema,
  JobOpeningChangeStatusRequestSchema,
  JobOpeningChangeStatusResponseSchema,
  JobOpeningDeleteResponseSchema,
  JobOpeningEditRequestSchema,
  JobOpeningEditResponseSchema,
  JobOpeningGetBaseResponseSchema,
  JobOpeningGetRequestSchema,
  JobOpeningGetResponseSchema,
} from '../schemas';

/** Every field is in the form, so no key is optional (values may still be null). */
export type IJobOpeningAddFormDto = Required<
  z.input<typeof JobOpeningAddRequestSchema>
>;
export type IJobOpeningAddResponseDto = z.infer<
  typeof JobOpeningAddResponseSchema
>;

export type IJobOpeningEditFormDto = Required<
  z.input<typeof JobOpeningEditRequestSchema>
>;
export type IJobOpeningEditResponseDto = z.infer<
  typeof JobOpeningEditResponseSchema
>;

export type IJobOpeningChangeStatusFormDto = z.input<
  typeof JobOpeningChangeStatusRequestSchema
>;
export type IJobOpeningChangeStatusResponseDto = z.infer<
  typeof JobOpeningChangeStatusResponseSchema
>;

export type IJobOpeningDeleteResponseDto = z.infer<
  typeof JobOpeningDeleteResponseSchema
>;

export type IJobOpeningGetFormDto = z.input<typeof JobOpeningGetRequestSchema>;
export type IJobOpeningGetResponseDto = z.infer<
  typeof JobOpeningGetResponseSchema
>;
export type IJobOpeningGetBaseResponseDto = z.infer<
  typeof JobOpeningGetBaseResponseSchema
>;
