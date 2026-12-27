/** Where one bill (PO → JMC → report → invoice → payment) stands: its next step. */
export enum EBillStage {
  PO_REJECTED = 'PO_REJECTED',
  ADD_JMC = 'ADD_JMC',
  JMC_REJECTED = 'JMC_REJECTED',
  ADD_REPORT = 'ADD_REPORT',
  REPORT_REJECTED = 'REPORT_REJECTED',
  ADD_INVOICE = 'ADD_INVOICE',
  INVOICE_APPROVAL = 'INVOICE_APPROVAL',
  INVOICE_REJECTED = 'INVOICE_REJECTED',
  PAYMENT_DUE = 'PAYMENT_DUE',
  PART_PAID = 'PART_PAID',
  TRANSFER_DUE = 'TRANSFER_DUE',
  SETTLED = 'SETTLED',
  /** Saved as "No invoice" with its report done: nothing left on this JMC. */
  NO_INVOICE = 'NO_INVOICE',
  /** This JMC is done but the PO still has value to invoice: the next JMC is due. */
  NEXT_JMC = 'NEXT_JMC',
}

/** Stages grouped for the step filter above the list. */
export enum EBillStageGroup {
  TO_DO = 'toDo',
  APPROVAL = 'approval',
  PAYMENT = 'payment',
  REJECTED = 'rejected',
  DONE = 'done',
}
