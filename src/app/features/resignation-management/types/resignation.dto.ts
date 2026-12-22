import * as z from 'zod';
import {
  ExitCandidateListSchema,
  MyResignationResponseSchema,
  RecordResignationRequestSchema,
  ResignationGetBaseResponseSchema,
  ResignationGetRequestSchema,
  ResignationGetResponseSchema,
  ResignationLetterResponseSchema,
  ResignationMessageResponseSchema,
  ResignationReasonRequestSchema,
  ResignationSchema,
  ResignationSubmitRequestSchema,
  ResignationTermsRequestSchema,
  ResignationWithdrawRequestSchema,
  TerminateEmployeeRequestSchema,
} from '../schemas/resignation.schema';

export type IResignationDto = z.infer<typeof ResignationSchema>;
export type IResignationGetFormDto = z.input<
  typeof ResignationGetRequestSchema
>;
export type IResignationGetBaseResponseDto = z.infer<
  typeof ResignationGetBaseResponseSchema
>;
export type IResignationGetResponseDto = z.infer<
  typeof ResignationGetResponseSchema
>;
export type IMyResignationResponseDto = z.infer<
  typeof MyResignationResponseSchema
>;
export type IResignationMessageResponseDto = z.infer<
  typeof ResignationMessageResponseSchema
>;
export type IResignationLetterResponseDto = z.infer<
  typeof ResignationLetterResponseSchema
>;
export type IResignationSubmitRequestDto = z.input<
  typeof ResignationSubmitRequestSchema
>;
export type IResignationTermsRequestDto = z.input<
  typeof ResignationTermsRequestSchema
>;
export type IResignationReasonRequestDto = z.input<
  typeof ResignationReasonRequestSchema
>;
export type IResignationWithdrawRequestDto = z.input<
  typeof ResignationWithdrawRequestSchema
>;
export type IExitCandidateDto = z.infer<typeof ExitCandidateListSchema>[number];
export type IRecordResignationRequestDto = z.input<
  typeof RecordResignationRequestSchema
>;
export type ITerminateEmployeeRequestDto = z.input<
  typeof TerminateEmployeeRequestSchema
>;
