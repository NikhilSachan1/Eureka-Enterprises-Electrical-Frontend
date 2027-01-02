import { EAdvanceClosureType } from '../types/advance-payment.enum';

export const ADVANCE_CLOSURE_TYPE_LABEL: Record<EAdvanceClosureType, string> = {
  [EAdvanceClosureType.REFUND]: 'Refund',
  [EAdvanceClosureType.LOSS]: 'Loss',
};

export const ADVANCE_CLOSE_DISABLE_REASON = {
  notApproved: 'Only an approved advance can be closed.',
  nothingToClose:
    'Nothing left to close: the paid / received amount is fully adjusted in invoices, already refunded / closed, or a closure is waiting for approval.',
} as const;
