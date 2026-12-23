/** How open money reads on each side. */
export const DOC_STATUS_AMOUNT_LABEL = {
  sales: 'to invoice',
  purchase: 'to pay',
} as const;

/** Badges show at most this count; above it they read "9+". */
export const DOC_STATUS_BADGE_MAX = 9;
