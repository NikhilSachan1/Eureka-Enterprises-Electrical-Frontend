/** Entries a full and final settlement adds to the expense ledger. */
export const SETTLEMENT_ENTRY_CATEGORIES: readonly string[] = [
  'leave_encashment',
  'notice_recovery',
  'salary_adjustment',
];

export const SETTLEMENT_ENTRY_REASONS = {
  ONE: 'This belongs to a full and final settlement. Add it again from the settlement page.',
  MANY: 'Some of the selected expenses belong to a full and final settlement. Add them again from the settlement page.',
} as const;
