import * as z from 'zod';
import {
  FinalSettlementDetailsSchema,
  FinalSettlementGetRequestSchema,
  FinalSettlementGetResponseSchema,
  FinalSettlementMessageResponseSchema,
  FinalSettlementSchema,
  SettleLedgerRequestSchema,
  SettlementCandidateListSchema,
  SettlementDocumentResponseSchema,
  StartFinalSettlementRequestSchema,
} from '../schemas/final-settlement.schema';

export type IFinalSettlementDto = z.infer<typeof FinalSettlementSchema>;
export type ISettlementEntryDto = NonNullable<
  IFinalSettlementDto['calculation']['work']
>['entries'][number];
export type IFinalSettlementDetailsDto = z.infer<
  typeof FinalSettlementDetailsSchema
>;
export type ISettlementOpenItemsDto = NonNullable<
  IFinalSettlementDetailsDto['openItems']
>;
export type IFinalSettlementGetFormDto = z.input<
  typeof FinalSettlementGetRequestSchema
>;
export type IFinalSettlementGetResponseDto = z.infer<
  typeof FinalSettlementGetResponseSchema
>;
export type ISettlementCandidateDto = z.infer<
  typeof SettlementCandidateListSchema
>[number];
export type IFinalSettlementMessageResponseDto = z.infer<
  typeof FinalSettlementMessageResponseSchema
>;
export type ISettlementDocumentResponseDto = z.infer<
  typeof SettlementDocumentResponseSchema
>;
export type IStartFinalSettlementRequestDto = z.input<
  typeof StartFinalSettlementRequestSchema
>;
export type ISettleLedgerRequestDto = z.input<typeof SettleLedgerRequestSchema>;
