import * as z from 'zod';
import {
  JobApplicationCancelTestRequestSchema,
  JobApplicationChangeTestResultRequestSchema,
  JobApplicationDecideTestRequestSchema,
  JobApplicationBankCountSchema,
  JobApplicationBankSizeResponseSchema,
  JobApplicationSendTestFormSchema,
  JobApplicationSendTestRequestSchema,
  JobApplicationTestActionFormSchema,
  JobApplicationTestListResponseSchema,
  JobApplicationTestMessageResponseSchema,
  JobApplicationTestReviewSchema,
  JobApplicationTestSchema,
} from '../schemas/job-application-test.schema';

export type IJobApplicationTestDto = z.infer<typeof JobApplicationTestSchema>;
export type IJobApplicationTestReviewDto = z.infer<
  typeof JobApplicationTestReviewSchema
>;
export type IJobApplicationTestListResponseDto = z.infer<
  typeof JobApplicationTestListResponseSchema
>;
export type IJobApplicationBankSizeResponseDto = z.infer<
  typeof JobApplicationBankSizeResponseSchema
>;
/** Active questions at the levels HR picked (or in the whole bank). */
export type IJobApplicationBankCountDto = z.infer<
  typeof JobApplicationBankCountSchema
>;
export type IJobApplicationSendTestRequestDto = z.input<
  typeof JobApplicationSendTestRequestSchema
>;
export type IJobApplicationDecideTestRequestDto = z.input<
  typeof JobApplicationDecideTestRequestSchema
>;
export type IJobApplicationCancelTestRequestDto = z.input<
  typeof JobApplicationCancelTestRequestSchema
>;
export type IJobApplicationTestMessageResponseDto = z.infer<
  typeof JobApplicationTestMessageResponseSchema
>;
// Required<> so each field has a config; empty values hold null.
export type IJobApplicationSendTestFormDto = Required<
  z.input<typeof JobApplicationSendTestFormSchema>
>;
export type IJobApplicationTestActionFormDto = Required<
  z.input<typeof JobApplicationTestActionFormSchema>
>;
export type IJobApplicationChangeTestResultRequestDto = z.input<
  typeof JobApplicationChangeTestResultRequestSchema
>;
