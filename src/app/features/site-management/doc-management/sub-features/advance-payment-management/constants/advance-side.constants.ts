import { IOptionDropdown } from '@shared/types';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { EAdvanceClosureType } from '../types/advance-payment.enum';
import type { IAdvanceSideText } from '../types/advance-payment.interface';

/**
 * Words that change with the advance's side. One advance module serves both:
 * PURCHASE: money we pay a vendor before the invoice (booked, then bank transferred).
 * SALE: money a contractor pays us before the invoice (approved, then bank received by hand).
 */
export const ADVANCE_SIDE_TEXT: Record<EDocContext, IAdvanceSideText> = {
  [EDocContext.PURCHASE]: {
    addButton: 'Add Advance Payment',
    addDialogMessage: 'Record an advance payment against a vendor PO.',
    drawerHeader: 'Advance Payment Details',
    drawerSubtitle: 'Detailed view of Advance Payment',
    moved: 'Paid to vendor',
    movedShort: 'Paid',
    refunded: 'Refunded by vendor (bank received)',
    loss: 'Loss (not coming back)',
    lossShort: 'Loss',
    lossPending: 'Loss pending approval',
    lossPendingShort: 'Loss pending',
    closuresTitle: 'Refund & Loss',
    closeTooltip: 'Close Balance (refund received / loss)',
    closeIntro:
      'Close the part of this advance that no invoice will use. Refund: the vendor paid it back — saved as a bank transfer received (+), final on save. Loss: it will not come back — needs approval in the Loss tab.',
    refundLoading:
      'Please wait while we record the refund as a bank transfer received.',
    lossLoading:
      'Please wait while we record the loss. It will wait for approval.',
    lossError: 'Could not record the loss. Please try again.',
    lossPendingMessage:
      'A loss for this advance is already waiting for approval. Approve or reject it in the Loss tab first, or record a refund.',
  },
  [EDocContext.SALES]: {
    addButton: 'Add Advance Received',
    addDialogMessage:
      'Record an advance the contractor pays against a contractor PO. After approval, record the money in with "Record Receipt".',
    drawerHeader: 'Contractor Advance Details',
    drawerSubtitle: 'Detailed view of the advance received from the contractor',
    moved: 'Received from contractor',
    movedShort: 'Received',
    refunded: 'Refunded to contractor (bank paid)',
    loss: 'Retained (kept, counted as money in)',
    lossShort: 'Retained',
    lossPending: 'Retained pending approval',
    lossPendingShort: 'Retained pending',
    closuresTitle: 'Refund & Retained',
    closeTooltip: 'Close Balance (refund to contractor / retained)',
    closeIntro:
      'Close the part of this advance that no invoice will use. Refund: we pay it back to the contractor — saved as a bank transfer paid (−), final on save. Retained: we keep it — needs approval in the Retained tab, then counts as money in.',
    refundLoading:
      'Please wait while we record the refund as a bank transfer paid to the contractor.',
    lossLoading:
      'Please wait while we record the retained amount. It will wait for approval.',
    lossError: 'Could not record the retained amount. Please try again.',
    lossPendingMessage:
      'A retained amount for this advance is already waiting for approval. Approve or reject it in the Retained tab first, or record a refund.',
  },
};

export const ADVANCE_SIDE_CLOSURE_OPTIONS: Record<
  EDocContext,
  IOptionDropdown[]
> = {
  [EDocContext.PURCHASE]: [
    {
      label: 'Refund — vendor paid the money back',
      value: EAdvanceClosureType.REFUND,
    },
    {
      label: 'Loss — money will not come back',
      value: EAdvanceClosureType.LOSS,
    },
  ],
  [EDocContext.SALES]: [
    {
      label: 'Refund — we pay the money back to the contractor',
      value: EAdvanceClosureType.REFUND,
    },
    {
      label: 'Retained — we keep the money (counts as money in)',
      value: EAdvanceClosureType.LOSS,
    },
  ],
};

/** The advance's side; rows from before contractor advances have no partyType: vendor. */
export function advanceSideOf(
  partyType: string | null | undefined
): EDocContext {
  return partyType === EDocContext.SALES
    ? EDocContext.SALES
    : EDocContext.PURCHASE;
}

export const ADVANCE_RECEIPT_DISABLE_REASON = {
  notApproved: 'Approve the advance first, then record the money received.',
  fullyReceived: 'The full advance amount is already received.',
} as const;
