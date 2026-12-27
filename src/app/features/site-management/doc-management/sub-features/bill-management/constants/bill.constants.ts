import type { IDocAmountSegment } from '@features/site-management/doc-management/shared/types/doc-amount.interface';
import { EDocAmountTone } from '@features/site-management/doc-management/shared/types/doc-amount.types';
import { EDataType } from '@shared/types';
import { EBillStage, EBillStageGroup } from '../types/bill.enum';
import { IBillStageMeta } from '../types/bill.interface';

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
};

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

/** Full-page loader while the invoice's register entry is fetched, before its dialog opens. */
export const BILL_TAX_LOADER = {
  GST_TITLE: 'Opening GST entry',
  TDS_TITLE: 'Opening TDS entry',
  message: (invoiceNumber: string | null): string =>
    `Getting the register entry of invoice ${invoiceNumber ?? ''}. This will just take a moment.`,
} as const;
