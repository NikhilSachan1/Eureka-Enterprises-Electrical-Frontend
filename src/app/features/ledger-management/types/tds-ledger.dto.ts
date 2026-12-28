import * as z from 'zod';
import {
  TdsLedgerGetRequestSchema,
  TdsLedgerGetResponseSchema,
  TdsLedgerRecordSchema,
  TdsLedgerTotalsSchema,
} from '../schemas/get-tds-ledger.schema';

export type ITdsLedgerGetFormDto = z.input<typeof TdsLedgerGetRequestSchema>;
export type ITdsLedgerGetResponseDto = z.infer<
  typeof TdsLedgerGetResponseSchema
>;
export type ITdsLedgerRecordDto = z.infer<typeof TdsLedgerRecordSchema>;
export type ITdsLedgerTotalsDto = z.infer<typeof TdsLedgerTotalsSchema>;
