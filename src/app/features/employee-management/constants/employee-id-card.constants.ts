/** Size and colours of the generated card image (portrait, same shape as a printed ID card). */
export const EMPLOYEE_ID_CARD_IMAGE = {
  WIDTH: 720,
  /** Height without the detail rows; each row adds DETAIL_ROW_HEIGHT. */
  BASE_HEIGHT: 950,
  DETAIL_ROW_HEIGHT: 54,
  HEADER_HEIGHT: 300,
  FOOTER_HEIGHT: 140,
  PHOTO_RADIUS: 130,
  QR_SIZE: 120,
  FONT_FAMILY: 'system-ui, "Segoe UI", Roboto, sans-serif',
  COLORS: {
    BRAND: '#006d5b',
    BRAND_DARK: '#005446',
    BRAND_SOFT: '#e6f2ef',
    INK: '#1e293b',
    MUTED: '#64748b',
    WHITE: '#ffffff',
  },
} as const;

export const EMPLOYEE_ID_CARD_TEXT = {
  TITLE: 'EMPLOYEE ID CARD',
  SCAN_HINT: 'Scan to verify this employee',
  /** Same address as on the payment advice. */
  ADDRESS_LINES: [
    '362, Outside Khanderao Gate, Jhansi Khas',
    'Jhansi, Uttar Pradesh - 284001',
  ],
} as const;
