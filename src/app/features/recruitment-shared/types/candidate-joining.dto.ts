import * as z from 'zod';
import {
  CandidateJoiningResponseSchema,
  JoiningEventSchema,
  JoiningLetterLinkSchema,
  JoiningMessageResponseSchema,
  JoiningViewSchema,
} from '../schemas/candidate-joining.schema';

export type IJoiningEventDto = z.infer<typeof JoiningEventSchema>;
export type IJoiningViewDto = z.infer<typeof JoiningViewSchema>;
export type ICandidateJoiningResponseDto = z.infer<
  typeof CandidateJoiningResponseSchema
>;
export type ICandidateJoiningDto = NonNullable<
  ICandidateJoiningResponseDto['joining']
>;
export type IJoiningLetterLinkDto = z.infer<typeof JoiningLetterLinkSchema>;
export type IJoiningMessageResponseDto = z.infer<
  typeof JoiningMessageResponseSchema
>;
