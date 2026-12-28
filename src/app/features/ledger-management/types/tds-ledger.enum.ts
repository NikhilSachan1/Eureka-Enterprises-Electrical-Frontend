/**
 * Where one TDS entry stands (API `status`). Vendor TDS: pending until its challan is deposited,
 * then deposited, then verified in 26Q. Contractor TDS has no challan: pending until it is seen in
 * 26AS, then verified.
 */
export enum ETdsLedgerStatus {
  PENDING = 'PENDING',
  DEPOSITED = 'DEPOSITED',
  VERIFIED = 'VERIFIED',
}
