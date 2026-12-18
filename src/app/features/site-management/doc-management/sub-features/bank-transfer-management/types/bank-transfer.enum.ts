/** Which way the money moved through our bank account. */
export enum EBankTransferDirection {
  /** Money out: paid to a vendor (debit). */
  PAID = 'PAID',
  /** Money in: received from a client, or an advance refunded by a vendor (credit). */
  RECEIVED = 'RECEIVED',
}
