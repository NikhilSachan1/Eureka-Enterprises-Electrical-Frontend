export const ADVANCE_LOSS_ROW_ACTION_DISABLE_REASON = {
  approveOnlyWhilePending:
    'Approve is only available while the loss is pending.',
  alreadyRejected: 'This loss is already rejected.',
  deleteApproved:
    'An approved loss has closed the advance balance. Reject (reverse) it first, then delete.',
} as const;
