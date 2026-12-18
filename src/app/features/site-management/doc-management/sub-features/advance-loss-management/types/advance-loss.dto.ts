import * as z from 'zod';
import {
  AddAdvanceLossRequestSchema,
  AddAdvanceLossResponseSchema,
  AdvanceLossGetBaseResponseSchema,
  AdvanceLossGetRequestSchema,
  AdvanceLossGetResponseSchema,
  ApproveAdvanceLossRequestSchema,
  ApproveAdvanceLossResponseSchema,
  DeleteAdvanceLossResponseSchema,
  RejectAdvanceLossRequestSchema,
  RejectAdvanceLossResponseSchema,
} from '../schemas';

export type IAdvanceLossGetBaseResponseDto = z.infer<
  typeof AdvanceLossGetBaseResponseSchema
>;
export type IAdvanceLossGetResponseDto = z.infer<
  typeof AdvanceLossGetResponseSchema
>;
export type IAdvanceLossGetFormDto = z.input<
  typeof AdvanceLossGetRequestSchema
>;

export type IAddAdvanceLossFormDto = z.input<
  typeof AddAdvanceLossRequestSchema
>;
export type IAddAdvanceLossResponseDto = z.infer<
  typeof AddAdvanceLossResponseSchema
>;

export type IApproveAdvanceLossFormDto = z.input<
  typeof ApproveAdvanceLossRequestSchema
>;
export type IApproveAdvanceLossResponseDto = z.infer<
  typeof ApproveAdvanceLossResponseSchema
>;

export type IRejectAdvanceLossFormDto = z.input<
  typeof RejectAdvanceLossRequestSchema
>;
export type IRejectAdvanceLossResponseDto = z.infer<
  typeof RejectAdvanceLossResponseSchema
>;

export type IDeleteAdvanceLossResponseDto = z.infer<
  typeof DeleteAdvanceLossResponseSchema
>;
