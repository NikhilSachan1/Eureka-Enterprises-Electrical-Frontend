import * as z from 'zod';
import {
  JobApplicationCancelInterviewRequestSchema,
  JobApplicationChangeInterviewResultRequestSchema,
  JobApplicationInterviewActionFormSchema,
  JobApplicationInterviewFeedbackRequestSchema,
  JobApplicationInterviewListResponseSchema,
  JobApplicationInterviewMessageResponseSchema,
  JobApplicationInterviewResultRequestSchema,
  JobApplicationInterviewSchema,
  JobApplicationRescheduleInterviewRequestSchema,
  JobApplicationScheduleInterviewFormSchema,
  JobApplicationScheduleInterviewRequestSchema,
} from '../schemas/job-application-interview.schema';

export type IJobApplicationInterviewDto = z.infer<
  typeof JobApplicationInterviewSchema
>;
export type IJobApplicationInterviewListResponseDto = z.infer<
  typeof JobApplicationInterviewListResponseSchema
>;
export type IJobApplicationScheduleInterviewRequestDto = z.input<
  typeof JobApplicationScheduleInterviewRequestSchema
>;
/** The details part, shared by schedule and reschedule. */
export type IJobApplicationInterviewDetailsRequestDto = Omit<
  IJobApplicationScheduleInterviewRequestDto,
  'roundType'
>;
export type IJobApplicationRescheduleInterviewRequestDto = z.input<
  typeof JobApplicationRescheduleInterviewRequestSchema
>;
export type IJobApplicationCancelInterviewRequestDto = z.input<
  typeof JobApplicationCancelInterviewRequestSchema
>;
export type IJobApplicationInterviewFeedbackRequestDto = z.input<
  typeof JobApplicationInterviewFeedbackRequestSchema
>;
export type IJobApplicationInterviewResultRequestDto = z.input<
  typeof JobApplicationInterviewResultRequestSchema
>;
export type IJobApplicationInterviewMessageResponseDto = z.infer<
  typeof JobApplicationInterviewMessageResponseSchema
>;
// Required<> so each field has a config; empty values hold null.
export type IJobApplicationScheduleInterviewFormDto = Required<
  z.input<typeof JobApplicationScheduleInterviewFormSchema>
>;
export type IJobApplicationInterviewActionFormDto = Required<
  z.input<typeof JobApplicationInterviewActionFormSchema>
>;
export type IJobApplicationChangeInterviewResultRequestDto = z.input<
  typeof JobApplicationChangeInterviewResultRequestSchema
>;
