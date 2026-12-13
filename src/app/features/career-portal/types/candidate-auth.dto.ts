import * as z from 'zod';
import {
  CandidateForgotPasswordRequestSchema,
  CandidateLoginRequestSchema,
  CandidateLoginResponseSchema,
  CandidateMessageSchema,
  CandidateOtpSentSchema,
  CandidateResendOtpResponseSchema,
  CandidateResetPasswordRequestSchema,
  CandidateSchema,
  CandidateSessionSchema,
  CandidateSignupRequestSchema,
  CandidateVerifyEmailRequestSchema,
} from '../schemas';
import {
  CareerJobListResponseSchema,
  CareerJobResponseSchema,
} from '../schemas/career-job.schema';

export type ICandidateSignupFormDto = z.input<
  typeof CandidateSignupRequestSchema
>;
export type ICandidateLoginFormDto = z.input<
  typeof CandidateLoginRequestSchema
>;
export type ICandidateForgotPasswordFormDto = z.input<
  typeof CandidateForgotPasswordRequestSchema
>;
/** The email comes from the URL, so the form only has the code. */
export type ICandidateVerifyEmailFormDto = Pick<
  z.output<typeof CandidateVerifyEmailRequestSchema>,
  'otp'
>;
export type ICandidateResetPasswordFormDto = Omit<
  z.input<typeof CandidateResetPasswordRequestSchema>,
  'email' | 'otp'
> & { otp: string };

export type ICandidateDto = z.infer<typeof CandidateSchema>;
export type ICandidateSessionDto = z.infer<typeof CandidateSessionSchema>;
export type ICandidateOtpSentDto = z.infer<typeof CandidateOtpSentSchema>;
export type ICandidateMessageDto = z.infer<typeof CandidateMessageSchema>;
export type ICandidateLoginResponseDto = z.infer<
  typeof CandidateLoginResponseSchema
>;
export type ICandidateResendOtpResponseDto = z.infer<
  typeof CandidateResendOtpResponseSchema
>;
export type ICareerJobResponseDto = z.infer<typeof CareerJobResponseSchema>;
export type ICareerJobListResponseDto = z.infer<
  typeof CareerJobListResponseSchema
>;
