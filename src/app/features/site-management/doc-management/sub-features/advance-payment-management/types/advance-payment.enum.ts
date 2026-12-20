/** How an advance's open balance is closed when no invoice will use it. */
export enum EAdvanceClosureType {
  /** The vendor paid the money back: a bank transfer received, final on save. */
  REFUND = 'REFUND',
  /** The money will not come back: booked as loss (project cost), with approval. */
  LOSS = 'LOSS',
}
