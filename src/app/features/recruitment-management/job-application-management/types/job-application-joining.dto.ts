import * as z from 'zod';
import {
  JobApplicationJoiningMessageResponseSchema,
  JobApplicationJoiningPanelSchema,
  JobApplicationMarkJoinedRequestSchema,
  JobApplicationMarkJoinedResponseSchema,
  JobApplicationSendJoiningLetterRequestSchema,
} from '../schemas/job-application-joining.schema';

export type IJobApplicationJoiningPanelDto = z.infer<
  typeof JobApplicationJoiningPanelSchema
>;
export type IJobApplicationSendJoiningLetterRequestDto = z.input<
  typeof JobApplicationSendJoiningLetterRequestSchema
>;
export type IJobApplicationMarkJoinedRequestDto = z.input<
  typeof JobApplicationMarkJoinedRequestSchema
>;
export type IJobApplicationMarkJoinedResponseDto = z.infer<
  typeof JobApplicationMarkJoinedResponseSchema
>;
export type IJobApplicationJoiningMessageResponseDto = z.infer<
  typeof JobApplicationJoiningMessageResponseSchema
>;
