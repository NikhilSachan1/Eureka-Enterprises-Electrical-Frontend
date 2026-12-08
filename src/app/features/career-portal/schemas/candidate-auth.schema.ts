import * as z from 'zod';
import { uuidField } from '@shared/schemas';
import { ECandidateOtpPurpose } from '../types/candidate-auth.enum';

const emailField = z.email().trim().toLowerCase();
/** p-inputotp gives the code as a string, sometimes as a number. */
const otpField = z.coerce
  .string()
  .trim()
  .regex(/^\d{6}$/);

export const CandidateSchema = z.looseObject({
  id: uuidField,
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.email(),
  phone: z.string().min(1),
});

export const CandidateSessionSchema = z.looseObject({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
  expiresIn: z.string().min(1),
  candidate: CandidateSchema,
});

/** The candidate must enter the emailed code before getting a session. */
export const CandidateOtpSentSchema = z.looseObject({
  verificationRequired: z.literal(true),
  email: z.email(),
  message: z.string().min(1),
  resendAfterSeconds: z.number().int().nonnegative(),
});

export const CandidateMessageSchema = z.looseObject({
  message: z.string().min(1),
});

export const CandidateSignupRequestSchema = z
  .object({
    firstName: z.string().trim().min(1).max(100),
    lastName: z.string().trim().min(1).max(100),
    email: emailField,
    phone: z.string().trim().min(10).max(10),
    password: z.string().min(8).max(64),
    confirmPassword: z.string().min(1),
  })
  .strict()
  .transform(({ confirmPassword: _confirm, ...rest }) => rest);

export const CandidateLoginRequestSchema = z
  .object({
    email: emailField,
    password: z.string().min(1),
  })
  .strict();

export const CandidateLoginResponseSchema = z.union([
  CandidateOtpSentSchema,
  CandidateSessionSchema,
]);

export const CandidateVerifyEmailRequestSchema = z
  .object({ email: emailField, otp: otpField })
  .strict();

export const CandidateResendOtpRequestSchema = z
  .object({ email: emailField, purpose: z.enum(ECandidateOtpPurpose) })
  .strict();

export const CandidateResendOtpResponseSchema = z.union([
  CandidateOtpSentSchema,
  CandidateMessageSchema,
]);

export const CandidateForgotPasswordRequestSchema = z
  .object({ email: emailField })
  .strict();

export const CandidateResetPasswordRequestSchema = z
  .object({
    email: emailField,
    otp: otpField,
    newPassword: z.string().min(8).max(64),
    confirmPassword: z.string().min(1),
  })
  .strict()
  .transform(({ confirmPassword: _confirm, ...rest }) => rest);

export const CandidateRefreshTokenRequestSchema = z
  .object({ refreshToken: z.string().min(1) })
  .strict();
