/** How open money reads on each side. */
export const DOC_STATUS_AMOUNT_LABEL = {
  sales: 'to invoice',
  purchase: 'to pay',
} as const;

/** Badges show at most this count; above it they read "9+". */
export const DOC_STATUS_BADGE_MAX = 9;

/** PO value not yet invoiced: what to do about it, on the PO's balance line in the document tree. */
export const PO_BALANCE_SALES_TEXT =
  'PO balance not invoiced — raise an invoice or short-close the PO';
export const PO_BALANCE_PURCHASE_TEXT =
  'PO balance not billed by the vendor — get the invoice or short-close the PO';
