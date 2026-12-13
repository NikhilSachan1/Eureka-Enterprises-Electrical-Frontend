import * as z from 'zod';
import {
  CandidateApplicationListResponseSchema,
  CandidateApplicationSchema,
  CandidateApplicationSummarySchema,
  CandidateApplyRequestSchema,
  CandidateApplyResponseSchema,
  CandidateWithdrawResponseSchema,
} from '../schemas/candidate-application.schema';
import { CandidateInterviewSchema } from '@features/recruitment-shared/schemas/candidate-interview.schema';

export type ICandidateInterviewDto = z.infer<typeof CandidateInterviewSchema>;

export type ICandidateApplicationDto = z.infer<
  typeof CandidateApplicationSchema
>;
export type ICandidateApplicationSummaryDto = z.infer<
  typeof CandidateApplicationSummarySchema
>;
export type ICandidateApplicationListDto = z.infer<
  typeof CandidateApplicationListResponseSchema
>;
export type ICandidateApplyRequestDto = z.infer<
  typeof CandidateApplyRequestSchema
>;
export type ICandidateApplyResponseDto = z.infer<
  typeof CandidateApplyResponseSchema
>;
export type ICandidateWithdrawResponseDto = z.infer<
  typeof CandidateWithdrawResponseSchema
>;
