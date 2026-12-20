import { IOptionDropdown } from '@shared/types';
import { EAdvanceClosureType } from '../types/advance-payment.enum';

export const ADVANCE_CLOSURE_TYPE_LABEL: Record<EAdvanceClosureType, string> = {
  [EAdvanceClosureType.REFUND]: 'Refund',
  [EAdvanceClosureType.LOSS]: 'Loss',
};

export const ADVANCE_CLOSURE_TYPE_OPTIONS: IOptionDropdown[] = [
  {
    label: 'Refund — vendor paid the money back',
    value: EAdvanceClosureType.REFUND,
  },
  {
    label: 'Loss — money will not come back',
    value: EAdvanceClosureType.LOSS,
  },
];

export const ADVANCE_CLOSE_DISABLE_REASON = {
  notApproved: 'Only an approved advance can be closed.',
  nothingToClose:
    'Nothing left to close: the paid amount is fully adjusted in invoices, already refunded / booked as loss, or a loss is waiting for approval.',
} as const;

export const ADVANCE_CLOSE_MESSAGES = {
  lossPending:
    'A loss for this advance is already waiting for approval. Approve or reject it in the Loss tab first, or record a refund.',
} as const;
