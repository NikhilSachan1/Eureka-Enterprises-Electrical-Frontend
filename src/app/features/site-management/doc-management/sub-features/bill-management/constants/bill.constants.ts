import type { IDocAmountSegment } from '@features/site-management/doc-management/shared/types/doc-amount.interface';
import { EDocAmountTone } from '@features/site-management/doc-management/shared/types/doc-amount.types';
import { EDataType } from '@shared/types';
import { EBillStage, EBillStageGroup } from '../types/bill.enum';
import { IBillLoader, IBillStageMeta } from '../types/bill.interface';

/** "—" in an amount cell with nothing to show (no invoice yet). */
export const BILL_EMPTY_AMOUNT_SEGMENTS: IDocAmountSegment[] = [
  {
    dataType: EDataType.CURRENCY,
    label: '',
    value: null,
    tone: EDocAmountTone.NEUTRAL,
  },
];

/** Amounts below this are rounding, not money still due. */
export const BILL_AMOUNT_TOLERANCE = 0.5;

export const BILL_STAGE_META: Record<EBillStage, IBillStageMeta> = {
  [EBillStage.PO_REJECTED]: {
    salesLabel: 'PO rejected',
    purchaseLabel: 'PO rejected',
    group: EBillStageGroup.REJECTED,
    severity: 'danger',
  },
  [EBillStage.ADD_JMC]: {
    salesLabel: 'JMC to add',
    purchaseLabel: 'JMC to add',
    group: EBillStageGroup.TO_DO,
    severity: 'info',
  },
  [EBillStage.JMC_REJECTED]: {
    salesLabel: 'JMC rejected',
    purchaseLabel: 'JMC rejected',
    group: EBillStageGroup.REJECTED,
    severity: 'danger',
  },
  [EBillStage.ADD_REPORT]: {
    salesLabel: 'Report to add',
    purchaseLabel: 'Report to add',
    group: EBillStageGroup.TO_DO,
    severity: 'info',
  },
  [EBillStage.REPORT_REJECTED]: {
    salesLabel: 'Report rejected',
    purchaseLabel: 'Report rejected',
    group: EBillStageGroup.REJECTED,
    severity: 'danger',
  },
  [EBillStage.ADD_INVOICE]: {
    salesLabel: 'To invoice',
    purchaseLabel: 'To invoice',
    group: EBillStageGroup.TO_DO,
    severity: 'info',
  },
  [EBillStage.INVOICE_APPROVAL]: {
    salesLabel: 'Invoice approval pending',
    purchaseLabel: 'Invoice approval pending',
    group: EBillStageGroup.APPROVAL,
    severity: 'warn',
  },
  [EBillStage.INVOICE_REJECTED]: {
    salesLabel: 'Invoice rejected',
    purchaseLabel: 'Invoice rejected',
    group: EBillStageGroup.REJECTED,
    severity: 'danger',
  },
  [EBillStage.PAYMENT_DUE]: {
    salesLabel: 'Payment due',
    purchaseLabel: 'To pay',
    group: EBillStageGroup.PAYMENT,
    severity: 'danger',
  },
  [EBillStage.PART_PAID]: {
    salesLabel: 'Part received',
    purchaseLabel: 'Part paid',
    group: EBillStageGroup.PAYMENT,
    severity: 'warn',
  },
  [EBillStage.TRANSFER_DUE]: {
    salesLabel: 'Bank transfer pending',
    purchaseLabel: 'Bank transfer pending',
    group: EBillStageGroup.PAYMENT,
    severity: 'warn',
  },
  [EBillStage.SETTLED]: {
    salesLabel: 'Settled',
    purchaseLabel: 'Settled',
    group: EBillStageGroup.DONE,
    severity: 'success',
  },
  [EBillStage.NO_INVOICE]: {
    salesLabel: 'Completed',
    purchaseLabel: 'Completed',
    group: EBillStageGroup.DONE,
    severity: 'success',
  },
  [EBillStage.NEXT_JMC]: {
    salesLabel: 'Next JMC to add',
    purchaseLabel: 'Next JMC to add',
    group: EBillStageGroup.TO_DO,
    severity: 'info',
  },
  [EBillStage.ADVANCE_APPROVAL]: {
    salesLabel: 'Advance approval pending',
    purchaseLabel: 'Advance approval pending',
    group: EBillStageGroup.APPROVAL,
    severity: 'warn',
  },
  [EBillStage.ADVANCE_REJECTED]: {
    salesLabel: 'Advance rejected',
    purchaseLabel: 'Advance rejected',
    group: EBillStageGroup.REJECTED,
    severity: 'danger',
  },
  [EBillStage.ADVANCE_MONEY_DUE]: {
    salesLabel: 'Advance to receive',
    purchaseLabel: 'Advance to pay',
    group: EBillStageGroup.PAYMENT,
    severity: 'danger',
  },
  [EBillStage.ADVANCE_INVOICE_PENDING]: {
    salesLabel: 'Waiting for invoice',
    purchaseLabel: 'Waiting for invoice',
    group: EBillStageGroup.TO_DO,
    severity: 'info',
  },
  [EBillStage.ADVANCE_TO_SETTLE]: {
    salesLabel: 'Advance to settle',
    purchaseLabel: 'Advance to settle',
    group: EBillStageGroup.ADVANCE,
    severity: 'warn',
  },
  [EBillStage.ADVANCE_LOSS_APPROVAL]: {
    salesLabel: 'Retained approval pending',
    purchaseLabel: 'Loss approval pending',
    group: EBillStageGroup.APPROVAL,
    severity: 'warn',
  },
  [EBillStage.ADVANCE_TO_CLOSE]: {
    salesLabel: 'Advance left over',
    purchaseLabel: 'Advance left over',
    group: EBillStageGroup.ADVANCE,
    severity: 'warn',
  },
  [EBillStage.ADVANCE_SETTLED]: {
    salesLabel: 'Advance settled',
    purchaseLabel: 'Advance settled',
    group: EBillStageGroup.DONE,
    severity: 'success',
  },
};

/** Under the next step: where the advance's money stands. */
export const BILL_ADVANCE_HINT = {
  approval: 'Approve it in the Advance tab',
  toPay: (amount: string): string => `${amount} still to pay`,
  toReceive: (amount: string): string => `${amount} still to receive`,
  toSettle: (amount: string): string => `${amount} to settle in an invoice`,
  toClose: (amount: string): string =>
    `${amount} left, PO fully invoiced: refund it or write it off`,
  lossApproval: (amount: string, tab: string): string =>
    `${amount}: approve it in the ${tab} tab`,
  noInvoice: (amount: string): string =>
    `${amount} to settle once this PO has an invoice`,
  invoiceNotApproved: (amount: string): string =>
    `${amount} to settle once the invoice is approved`,
  /** Every invoice of the PO is already covered: nothing to settle against. */
  invoicesCovered: (amount: string): string =>
    `${amount} left, but every invoice of this PO is already fully paid. Settle it in the next invoice, or refund it`,
  /** On an invoice row of the same PO. */
  available: (amount: string): string => `${amount} advance available`,
} as const;

/** Why an advance action on a row is blocked. */
export const BILL_ADVANCE_ACTION_REASON = {
  approveInvoice: 'Approve the invoice first',
  settleFirst: (amount: string): string =>
    `Settle the advance of this PO first: ${amount} is left`,
  notPaid: 'Advance not paid to the vendor yet: record its bank transfer first',
  notReceived:
    'Advance not received from the contractor yet: record the receipt first',
  noInvoice: 'This PO has no approved invoice with an amount due',
  notBooked: 'No booked payment is waiting for a transfer on this advance',
} as const;

/** The settle form's line when it is opened from an advance (the invoice is picked in it). */
export const BILL_SETTLE_FROM_ADVANCE_MESSAGE =
  'Pick the invoice of this PO to settle the advance against.';

/** Why an invoice of the PO cannot be picked in the settle form. */
export const BILL_SETTLE_INVOICE_REASON = {
  /** Not a block: what the invoice can still take. */
  due: (amount: string): string => `${amount} due`,
  rejected: 'This invoice was rejected',
  notApproved: 'Approval pending: approve it in the Invoice tab first',
  booked: (amount: string): string =>
    `Payment already booked: ${amount} waiting for bank transfer`,
  paid: 'Already fully paid, nothing left to settle',
  received: 'Already fully received, nothing left to settle',
} as const;

/** Under the next step: how much of the PO is still to invoice. */
export const BILL_PO_LEFT_HINT = (amount: string): string =>
  `${amount} of the PO left to invoice`;

/** Field the step metrics filter on (the bills list filters in the page, not through the API). */
export const BILL_STAGE_FILTER_FIELD = 'billStage';

/** The overview column (project, client, contractor / vendor), with or without a project picked. */
export const BILL_WORKSPACE_FIELD = 'docWorkspaceContext';

export const BILL_EMPTY_MESSAGE = {
  title: 'No POs to track yet.',
  description:
    'Add a PO, then a JMC on it. Each JMC shows here with its next step.',
} as const;

/** GST / TDS steps started from a bill row: when the invoice's register entry cannot be used. */
export const BILL_TAX_MESSAGE = {
  GST_NONE: 'This invoice has no GST entry waiting for this step.',
  TDS_NONE: 'This invoice has no TDS entry waiting for this step.',
  LOAD_FAILED: 'Could not load the tax entries of this invoice. Try again.',
} as const;

/** Full-page loader while a dialog's invoice / advance is fetched, before the dialog opens. */
export const BILL_RECORD_LOADER = {
  invoice: (invoiceNumber: string | null): IBillLoader => ({
    title: 'Opening invoice',
    message: `Getting invoice ${invoiceNumber ?? ''}. This will just take a moment.`,
  }),
  advance: (advanceNumber: string | null): IBillLoader => ({
    title: 'Opening advance',
    message: `Getting advance ${advanceNumber ?? ''}. This will just take a moment.`,
  }),
  failed: 'Could not load this record. Please try again.',
} as const;

/** Full-page loader while the invoice's register entry is fetched, before its dialog opens. */
export const BILL_TAX_LOADER = {
  GST_TITLE: 'Opening GST entry',
  TDS_TITLE: 'Opening TDS entry',
  message: (invoiceNumber: string | null): string =>
    `Getting the register entry of invoice ${invoiceNumber ?? ''}. This will just take a moment.`,
} as const;
