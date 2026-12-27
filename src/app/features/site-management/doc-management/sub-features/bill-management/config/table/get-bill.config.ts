import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { COMMON_ROW_ACTIONS } from '@shared/config';
import { ICONS } from '@shared/constants';
import {
  EButtonActionType,
  EButtonSeverity,
  EDataType,
  IDataTableConfig,
  IDataTableHeaderConfig,
  IEnhancedTableConfig,
  ITableActionConfig,
} from '@shared/types';
import {
  BILL_AMOUNT_TOLERANCE,
  BILL_EMPTY_MESSAGE,
  BILL_WORKSPACE_FIELD,
} from '../../constants/bill.constants';
import { EBillStage } from '../../types/bill.enum';
import { IBillRow } from '../../types/bill.interface';
import {
  getGstVerifyPortalName,
  getTdsVerifyPortalName,
} from '@features/site-management/doc-management/shared/utils/tax-register-status.util';
import {
  billGstSettleDisableReason,
  billHasGstToSettle,
  billHasTds,
  billInvoiceDisableReason,
  billPaymentDisableReason,
  billTdsVerifyDisableReason,
} from '../../utils/bill-row.util';

const BILL_TABLE_CONFIG: Partial<IDataTableConfig> = {
  emptyMessage: BILL_EMPTY_MESSAGE.title,
  emptyMessageDescription: BILL_EMPTY_MESSAGE.description,
  showCheckbox: false,
  showViewModeToggle: false,
  enableServerSide: false,
  rowActionsLimit: 3,
};

const BILL_TABLE_HEADERS: Partial<IDataTableHeaderConfig>[] = [
  {
    field: 'documentReferenceHierarchy',
    header: 'Documents',
    bodyTemplate: EDataType.TEXT,
    customTemplateKey: 'billDocuments',
    showSort: false,
  },
  {
    // Same project / client / party cell as the other document lists.
    field: BILL_WORKSPACE_FIELD,
    header: 'Workspace overview',
    bodyTemplate: EDataType.TEXT,
    customTemplateKey: 'docWorkspaceContext',
    showSort: false,
  },
  {
    field: 'poAmountSegments',
    header: 'PO amount',
    bodyTemplate: EDataType.TEXT,
    customTemplateKey: 'billPoAmounts',
    showSort: false,
  },
  {
    field: 'invoiceAmountSegments',
    header: 'Invoice amount',
    bodyTemplate: EDataType.TEXT,
    customTemplateKey: 'billInvoiceAmounts',
    showSort: false,
  },
  {
    field: 'paymentSummary',
    header: 'Payment summary',
    bodyTemplate: EDataType.TEXT,
    customTemplateKey: 'billPaymentSummary',
    showSort: false,
  },
  {
    field: 'stageLabel',
    header: 'Next step',
    bodyTemplate: EDataType.TEXT,
    customTemplateKey: 'billStage',
    showSort: false,
  },
];

/** Stages where the invoice exists but is not settled: the payment button shows (maybe disabled). */
const PAYABLE_OR_BLOCKED_STAGES: readonly EBillStage[] = [
  EBillStage.INVOICE_APPROVAL,
  EBillStage.INVOICE_REJECTED,
  EBillStage.PAYMENT_DUE,
  EBillStage.PART_PAID,
];

/** The invoice is the next document (on purchase it waits for the report). */
const INVOICE_NEXT_STAGES: readonly EBillStage[] = [
  EBillStage.ADD_INVOICE,
  EBillStage.ADD_REPORT,
  EBillStage.REPORT_REJECTED,
];

const isPayable = (row: IBillRow): boolean =>
  row.stage === EBillStage.PAYMENT_DUE || row.stage === EBillStage.PART_PAID;

/** The invoice's GST / TDS register steps, done from the bill row (same dialogs as the registers). */
const buildBillTaxActions = (
  side: EDocContext
): Partial<ITableActionConfig<IBillRow>>[] => {
  const isPurchase = side === EDocContext.PURCHASE;
  const actions: Partial<ITableActionConfig<IBillRow>>[] = [
    {
      id: EButtonActionType.VERIFY_GST,
      label: 'Verify GST',
      icon: ICONS.PAYMENT.VERIFY,
      severity: EButtonSeverity.HELP,
      tooltip: `Verify this invoice in ${getGstVerifyPortalName(side)}`,
      permission: [APP_PERMISSION.GST.APPROVE],
      hideWhen: row => !row.gst || row.gst.isVerified,
    },
    {
      id: EButtonActionType.SETTLE_GST,
      label: isPurchase ? 'Release GST' : 'GST received',
      icon: ICONS.PAYMENT.TAX,
      severity: EButtonSeverity.SUCCESS,
      tooltip: isPurchase
        ? 'Book the held GST release to the vendor'
        : 'Mark the held GST received from the client',
      permission: [APP_PERMISSION.GST.RELEASE],
      hideWhen: row => !billHasGstToSettle(row),
      disableWhen: row => !!billGstSettleDisableReason(row),
      disableReason: billGstSettleDisableReason,
    },
  ];

  // Contractor TDS is deposited by the client: no challan on sales.
  if (isPurchase) {
    actions.push({
      id: EButtonActionType.RECORD_TDS_CHALLAN,
      label: 'Record TDS challan',
      icon: ICONS.PAYMENT.TAX,
      severity: EButtonSeverity.SUCCESS,
      tooltip: 'Record the challan this TDS was deposited with',
      permission: [APP_PERMISSION.TDS.RELEASE],
      hideWhen: row => !billHasTds(row) || !!row.tds?.isDeposited,
    });
  }

  actions.push({
    id: EButtonActionType.VERIFY_TDS,
    label: 'Verify TDS',
    icon: ICONS.PAYMENT.VERIFY,
    severity: EButtonSeverity.HELP,
    tooltip: `Verify this TDS in ${getTdsVerifyPortalName(side)}`,
    permission: [APP_PERMISSION.TDS.APPROVE],
    hideWhen: row => !billHasTds(row) || !!row.tds?.isVerified,
    disableWhen: row => !!billTdsVerifyDisableReason(row),
    disableReason: billTdsVerifyDisableReason,
  });
  return actions;
};

const buildBillRowActions = (
  side: EDocContext
): Partial<ITableActionConfig<IBillRow>>[] => {
  const actions: Partial<ITableActionConfig<IBillRow>>[] = [
    {
      ...COMMON_ROW_ACTIONS.VIEW,
      severity: EButtonSeverity.INFO,
      tooltip: 'See every document of this PO',
    },
    {
      id: EButtonActionType.ADD_JMC,
      label: 'Add JMC',
      icon: ICONS.COMMON.PLUS,
      severity: EButtonSeverity.PRIMARY,
      tooltip: 'Add a JMC on this PO',
      permission: [APP_PERMISSION.JMC_DOC.ADD],
      hideWhen: row =>
        row.stage !== EBillStage.ADD_JMC && row.stage !== EBillStage.NEXT_JMC,
    },
    {
      id: EButtonActionType.ADD_REPORT,
      label: 'Add report',
      icon: ICONS.COMMON.PLUS,
      severity:
        side === EDocContext.PURCHASE
          ? EButtonSeverity.PRIMARY
          : EButtonSeverity.HELP,
      tooltip:
        side === EDocContext.PURCHASE
          ? 'Add the report: the invoice needs it'
          : 'Add the report (optional on sales)',
      permission: [APP_PERMISSION.REPORT_DOC.ADD],
      hideWhen: row => !row.canAddReport,
    },
    {
      id: EButtonActionType.ADD_INVOICE,
      label: 'Create invoice',
      icon: ICONS.COMMON.PLUS,
      severity: EButtonSeverity.PRIMARY,
      tooltip: 'Create the invoice of this JMC',
      permission: [APP_PERMISSION.INVOICE_DOC.ADD],
      hideWhen: row =>
        row.isNoInvoice || !INVOICE_NEXT_STAGES.includes(row.stage),
      disableWhen: row => row.stage !== EBillStage.ADD_INVOICE,
      disableReason: billInvoiceDisableReason,
    },
  ];

  if (side === EDocContext.SALES) {
    actions.push({
      id: EButtonActionType.RECORD_RECEIPT,
      label: 'Record payment',
      icon: ICONS.PAYMENT.RECORD,
      severity: EButtonSeverity.SUCCESS,
      tooltip: 'Record money received on this invoice',
      permission: [APP_PERMISSION.BANK_TRANSFER_DOC.ADD],
      hideWhen: row =>
        !row.invoiceId || !PAYABLE_OR_BLOCKED_STAGES.includes(row.stage),
      disableWhen: row => !isPayable(row),
      disableReason: billPaymentDisableReason,
    });
    return [...actions, ...buildBillTaxActions(side)];
  }

  actions.push(
    {
      id: EButtonActionType.BOOK_PAYMENT,
      label: 'Book payment',
      icon: ICONS.PAYMENT.RECORD,
      severity: EButtonSeverity.SUCCESS,
      tooltip: 'Book the payment of this invoice',
      permission: [APP_PERMISSION.BOOK_PAYMENT_DOC.ADD],
      hideWhen: row =>
        !row.invoiceId || !PAYABLE_OR_BLOCKED_STAGES.includes(row.stage),
      disableWhen: row => !isPayable(row),
      disableReason: billPaymentDisableReason,
    },
    {
      id: EButtonActionType.TRANSFER,
      label: 'Bank transfer',
      icon: ICONS.COMMON.ARROW_RIGHT_LEFT,
      severity: EButtonSeverity.SUCCESS,
      tooltip: 'Record the bank transfer of a booked payment',
      permission: [APP_PERMISSION.BANK_TRANSFER_DOC.ADD],
      hideWhen: row =>
        !row.invoiceId || row.awaitingTransfer <= BILL_AMOUNT_TOLERANCE,
    }
  );
  return [...actions, ...buildBillTaxActions(side)];
};

export function createBillTableEnhancedConfig(
  side: EDocContext
): IEnhancedTableConfig<IBillRow> {
  return {
    tableConfig: BILL_TABLE_CONFIG,
    headers: BILL_TABLE_HEADERS,
    rowActions: buildBillRowActions(side),
    bulkActions: [],
  };
}
