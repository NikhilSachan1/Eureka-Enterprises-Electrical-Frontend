/** Help text under "Payable Amount" in the edit popup, when the amount cannot be raised. */
export const PAYMENT_SHEET_EDIT_AMOUNT_HINT = {
  /** HR / Admin review: decrease only. */
  REVIEW:
    'You can lower the amount here. To pay more, return the sheet to the Operation Manager.',
  /** Vendor and wallet lines: capped at what is due. */
  CAPPED: 'You can lower the amount here, but not above what is due.',
} as const;

/** Mode shown on a paid line that has neither a source account nor a UTR. */
export const PAYMENT_SHEET_CASH_MODE_LABEL = 'Cash';

/** Record Payment warning when the line's dues were cleared elsewhere after it was added. */
export const PAYMENT_SHEET_ADVANCE_NOTICE = {
  TITLE: (advance: string): string => `${advance} will go out as an advance`,
  MESSAGE: (totalAdvance: string): string =>
    `This employee's dues were cleared by another payment after this line was added. Make sure this money is not already paid. They will hold ${totalAdvance} as advance after this.`,
} as const;
