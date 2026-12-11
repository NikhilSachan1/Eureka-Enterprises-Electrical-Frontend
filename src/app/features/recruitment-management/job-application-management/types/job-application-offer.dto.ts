import * as z from 'zod';
import {
  JobApplicationOfferListResponseSchema,
  JobApplicationOfferMessageResponseSchema,
  JobApplicationOfferReasonRequestSchema,
  JobApplicationOfferSchema,
  JobApplicationSendOfferRequestSchema,
} from '../schemas/job-application-offer.schema';

export type IJobApplicationOfferDto = z.infer<typeof JobApplicationOfferSchema>;
export type IJobApplicationOfferListResponseDto = z.infer<
  typeof JobApplicationOfferListResponseSchema
>;
export type IJobApplicationSendOfferRequestDto = z.input<
  typeof JobApplicationSendOfferRequestSchema
>;
export type IJobApplicationOfferReasonRequestDto = z.infer<
  typeof JobApplicationOfferReasonRequestSchema
>;
export type IJobApplicationOfferMessageResponseDto = z.infer<
  typeof JobApplicationOfferMessageResponseSchema
>;
