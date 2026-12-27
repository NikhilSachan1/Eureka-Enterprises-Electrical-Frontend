/** Which ledger: contractor = SALE invoices, vendor = PURCHASE invoices (API `partyType`). */
export enum EInvoiceLedgerSide {
  CONTRACTOR = 'SALE',
  VENDOR = 'PURCHASE',
}

/** Indian FY quarters: Q1 = Apr–Jun … Q4 = Jan–Mar. */
export enum EInvoiceLedgerQuarter {
  Q1 = 'Q1',
  Q2 = 'Q2',
  Q3 = 'Q3',
  Q4 = 'Q4',
}

/** Invoice payment after advances: nothing left, something received, nothing received. */
export enum EInvoiceLedgerPaymentStatus {
  PAID = 'PAID',
  PARTIAL = 'PARTIAL',
  UNPAID = 'UNPAID',
}

/** What "Export" produces: a PDF, or one HTML file that filters its own invoices offline. */
export enum EInvoiceLedgerExportFormat {
  PDF = 'pdf',
  INTERACTIVE = 'interactive',
}

/** Age of an outstanding invoice, counted from its invoice date. */
export enum EInvoiceLedgerAgeingBucket {
  D0_30 = 'D0_30',
  D31_60 = 'D31_60',
  D61_90 = 'D61_90',
  D90_PLUS = 'D90_PLUS',
  UNDATED = 'UNDATED',
}

/** How the ledger is read: invoice-wise, or as the party's account statement (Marg / Tally). */
export enum EInvoiceLedgerView {
  INVOICES = 'invoices',
  STATEMENT = 'statement',
}

/**
 * One account statement line: a bill (net of TDS — TDS runs through the TDS Bank Account, not the
 * party account), a payment / receipt, a GST transfer, or a vendor advance balance refunded to us
 * (REFUND, a bank transfer received) or booked as loss (LOSS).
 */
export enum EInvoiceLedgerStatementKind {
  BILL = 'BILL',
  PAYMENT = 'PAYMENT',
  GST = 'GST',
  REFUND = 'REFUND',
  LOSS = 'LOSS',
}
