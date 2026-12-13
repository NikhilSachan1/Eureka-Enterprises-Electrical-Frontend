import * as z from 'zod';
import {
  CandidateTestAnswersRequestSchema,
  CandidateTestAnswersResponseSchema,
  CandidateTestAwayResponseSchema,
  CandidateTestReviewSchema,
  CandidateTestSummarySchema,
  CandidateTestViewSchema,
} from '../schemas/candidate-test.schema';

export type ICandidateTestSummaryDto = z.infer<
  typeof CandidateTestSummarySchema
>;
export type ICandidateTestViewDto = z.infer<typeof CandidateTestViewSchema>;
export type ICandidateTestReviewDto = z.infer<typeof CandidateTestReviewSchema>;
export type ICandidateTestAwayResponseDto = z.infer<
  typeof CandidateTestAwayResponseSchema
>;
export type ICandidateTestAnswersRequestDto = z.input<
  typeof CandidateTestAnswersRequestSchema
>;
export type ICandidateTestAnswersResponseDto = z.infer<
  typeof CandidateTestAnswersResponseSchema
>;
