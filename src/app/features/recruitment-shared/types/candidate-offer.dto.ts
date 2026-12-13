import * as z from 'zod';
import {
  CandidateOfferCounterRequestSchema,
  CandidateOfferDeclineRequestSchema,
  CandidateOfferMessageResponseSchema,
  CandidateOfferSummarySchema,
  CandidateOfferViewSchema,
  OfferEventSchema,
  OfferTermsSchema,
  AcceptLetterRequestSchema,
  OfferLetterLinkSchema,
} from '../schemas/candidate-offer.schema';

export type IOfferTermsDto = z.infer<typeof OfferTermsSchema>;
export type IOfferEventDto = z.infer<typeof OfferEventSchema>;
export type ICandidateOfferSummaryDto = z.infer<
  typeof CandidateOfferSummarySchema
>;
export type ICandidateOfferViewDto = z.infer<typeof CandidateOfferViewSchema>;
export type ICandidateOfferDeclineRequestDto = z.infer<
  typeof CandidateOfferDeclineRequestSchema
>;
export type ICandidateOfferCounterRequestDto = z.infer<
  typeof CandidateOfferCounterRequestSchema
>;
export type ICandidateOfferMessageResponseDto = z.infer<
  typeof CandidateOfferMessageResponseSchema
>;

export type IAcceptLetterRequestDto = z.input<typeof AcceptLetterRequestSchema>;
export type IOfferLetterLinkDto = z.infer<typeof OfferLetterLinkSchema>;
