import * as z from 'zod';
import {
  JobApplicationChangeStatusFormSchema,
  JobApplicationChangeStatusRequestSchema,
  JobApplicationChangeStatusResponseSchema,
  JobApplicationReopenRequestSchema,
  JobApplicationReopenResponseSchema,
  JobApplicationDetailResponseSchema,
  JobApplicationDocumentUrlResponseSchema,
  JobApplicationEventSchema,
  JobApplicationGetBaseResponseSchema,
  JobApplicationGetRequestSchema,
  JobApplicationGetResponseSchema,
  JobApplicationJobOptionsResponseSchema,
  JobApplicationSkipRequestSchema,
  JobApplicationSkipResponseSchema,
  JobApplicationSkipSchema,
} from '../schemas/job-application.schema';

export type IJobApplicationGetFormDto = z.input<
  typeof JobApplicationGetRequestSchema
>;
export type IJobApplicationGetBaseResponseDto = z.infer<
  typeof JobApplicationGetBaseResponseSchema
>;
export type IJobApplicationGetResponseDto = z.infer<
  typeof JobApplicationGetResponseSchema
>;
export type IJobApplicationJobOptionsResponseDto = z.infer<
  typeof JobApplicationJobOptionsResponseSchema
>;
export type IJobApplicationDetailResponseDto = z.infer<
  typeof JobApplicationDetailResponseSchema
>;
export type IJobApplicationEventDto = z.infer<typeof JobApplicationEventSchema>;
export type IJobApplicationDocumentUrlResponseDto = z.infer<
  typeof JobApplicationDocumentUrlResponseSchema
>;
export type IJobApplicationChangeStatusRequestDto = z.input<
  typeof JobApplicationChangeStatusRequestSchema
>;
export type IJobApplicationChangeStatusResponseDto = z.infer<
  typeof JobApplicationChangeStatusResponseSchema
>;
// Required<> so the field has a config; an empty note holds null.
export type IJobApplicationChangeStatusFormDto = Required<
  z.input<typeof JobApplicationChangeStatusFormSchema>
>;
export type IJobApplicationReopenRequestDto = z.input<
  typeof JobApplicationReopenRequestSchema
>;
export type IJobApplicationReopenResponseDto = z.infer<
  typeof JobApplicationReopenResponseSchema
>;
export type IJobApplicationSkipDto = z.infer<typeof JobApplicationSkipSchema>;
export type IJobApplicationSkipRequestDto = z.input<
  typeof JobApplicationSkipRequestSchema
>;
export type IJobApplicationSkipResponseDto = z.infer<
  typeof JobApplicationSkipResponseSchema
>;
