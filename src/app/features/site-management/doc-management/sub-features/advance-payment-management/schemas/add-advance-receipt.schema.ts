import {
  AddAdvanceRefundRequestSchema,
  AddAdvanceRefundResponseSchema,
} from './add-advance-refund.schema';

/**
 * Money a contractor paid against an approved contractor advance: saved as a contractor-side bank
 * transfer received, linked to the advance (no invoice yet). Final on save. The body is the same as
 * an advance refund's; only the endpoint and its permission differ.
 */
export const AddAdvanceReceiptRequestSchema = AddAdvanceRefundRequestSchema;

export const AddAdvanceReceiptResponseSchema = AddAdvanceRefundResponseSchema;
