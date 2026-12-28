import { COMMON_ROW_ACTIONS } from '@shared/config';
import {
  EButtonActionType,
  EDataType,
  IDataTableConfig,
  IDataTableHeaderConfig,
  IEnhancedTableConfig,
  ITableActionConfig,
} from '@shared/types';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { IAdvancePaymentGetBaseResponseDto } from '../../types/advance-payment.dto';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { ADVANCE_SIDE_TEXT } from '../../constants/advance-side.constants';
import {
  advancePaymentApproveDisableReason,
  advancePaymentDeleteDisableReason,
  advancePaymentEditDisableReason,
  advancePaymentCloseDisableReason,
  advancePaymentRejectDisableReason,
  shouldDisableAdvancePaymentApprove,
  shouldDisableAdvancePaymentDelete,
  shouldDisableAdvancePaymentEdit,
  shouldDisableAdvancePaymentClose,
  shouldDisableAdvancePaymentReject,
  advanceReceiptDisableReason,
  shouldDisableAdvanceReceipt,
} from '../../utils/advance-payment-table-row.util';

export const ADVANCE_PAYMENT_TABLE_CONFIG: Partial<IDataTableConfig> = {
  emptyMessage: 'No advance payment record found.',
};

export const ADVANCE_PAYMENT_TABLE_HEADERS_CONFIG: Partial<IDataTableHeaderConfig>[] =
  [
    {
      field: 'docWorkspaceContext',
      header: 'Workspace overview',
      bodyTemplate: EDataType.TEXT,
      customTemplateKey: 'docWorkspaceContext',
      showSort: false,
    },
    {
      field: 'advanceNumber',
      header: 'Advance No.',
      bodyTemplate: EDataType.TEXT,
      serverSideFilterAndSortConfig: { sortField: 'advanceNumber' },
    },
    {
      field: 'advanceDate',
      header: 'Advance Date',
      bodyTemplate: EDataType.DATE,
      dataType: EDataType.DATE,
      serverSideFilterAndSortConfig: { sortField: 'advanceDate' },
    },
    {
      field: 'poDoc',
      header: 'PO',
      bodyTemplate: EDataType.TEXT,
      customTemplateKey: 'advancePaymentPo',
      showSort: false,
    },
    {
      field: 'amount',
      header: 'Amounts',
      bodyTemplate: EDataType.TEXT,
      customTemplateKey: 'advancePaymentAmounts',
      showSort: false,
    },
    {
      field: 'fileKeys',
      header: 'Attachment',
      bodyTemplate: EDataType.ATTACHMENTS,
      showSort: false,
    },
    {
      field: 'approvalStatus',
      header: 'Status',
      bodyTemplate: EDataType.STATUS,
      statusConfig: { rounded: true },
      showSort: false,
    },
  ];

/**
 * Contractor advance only: the money comes in by hand after approval (no book payment), possibly in
 * parts. Stays visible once fully received, disabled with the reason.
 */
const RECORD_ADVANCE_RECEIPT_ROW_ACTION: Partial<
  ITableActionConfig<IAdvancePaymentGetBaseResponseDto>
> = {
  id: EButtonActionType.RECORD_ADVANCE_RECEIPT,
  tooltip: 'Record Receipt (money received from the contractor)',
  disableWhen: shouldDisableAdvanceReceipt,
  disableReason: advanceReceiptDisableReason,
  permission: [APP_PERMISSION.ADVANCE_PAYMENT_DOC.RECEIVE],
};

const ADVANCE_PAYMENT_TABLE_ROW_ACTIONS_CONFIG: Partial<
  ITableActionConfig<IAdvancePaymentGetBaseResponseDto>
>[] = [
  {
    ...COMMON_ROW_ACTIONS.VIEW,
    tooltip: 'View Advance Payment Details',
    permission: [APP_PERMISSION.ADVANCE_PAYMENT_DOC.VIEW_DETAIL],
  },
  {
    ...COMMON_ROW_ACTIONS.EDIT,
    tooltip: 'Edit Advance Payment',
    disableWhen: shouldDisableAdvancePaymentEdit,
    disableReason: advancePaymentEditDisableReason,
    permission: [APP_PERMISSION.ADVANCE_PAYMENT_DOC.EDIT],
  },
  {
    ...COMMON_ROW_ACTIONS.DELETE,
    tooltip: 'Delete Advance Payment',
    disableWhen: shouldDisableAdvancePaymentDelete,
    disableReason: advancePaymentDeleteDisableReason,
    permission: [APP_PERMISSION.ADVANCE_PAYMENT_DOC.DELETE],
  },
  {
    ...COMMON_ROW_ACTIONS.APPROVE,
    tooltip: 'Approve Advance Payment',
    disableWhen: shouldDisableAdvancePaymentApprove,
    disableReason: advancePaymentApproveDisableReason,
    permission: [APP_PERMISSION.ADVANCE_PAYMENT_DOC.APPROVE],
  },
  {
    ...COMMON_ROW_ACTIONS.REJECT,
    tooltip: 'Reject Advance Payment',
    disableWhen: shouldDisableAdvancePaymentReject,
    disableReason: advancePaymentRejectDisableReason,
    permission: [APP_PERMISSION.ADVANCE_PAYMENT_DOC.REJECT],
  },
  {
    id: EButtonActionType.CLOSE_ADVANCE,
    tooltip: 'Close Balance (refund received / loss)',
    // Only where money was paid and something is left: avoids a row of always-disabled buttons.
    hideWhen: (row: IAdvancePaymentGetBaseResponseDto) =>
      Number(row.paidAmount ?? 0) <= 0,
    disableWhen: shouldDisableAdvancePaymentClose,
    disableReason: advancePaymentCloseDisableReason,
    // Refund and loss have their own permissions; either one shows the button.
    permission: [
      APP_PERMISSION.ADVANCE_PAYMENT_DOC.REFUND,
      APP_PERMISSION.ADVANCE_PAYMENT_DOC.LOSS_ADD,
    ],
  },
];

/** `side`: the workspace tab — vendor advances paid (PURCHASE) or contractor advances received (SALE). */
export function createAdvancePaymentTableEnhancedConfig(
  side: EDocContext = EDocContext.PURCHASE
): IEnhancedTableConfig<IAdvancePaymentGetBaseResponseDto> {
  if (side !== EDocContext.SALES) {
    return {
      tableConfig: ADVANCE_PAYMENT_TABLE_CONFIG,
      headers: ADVANCE_PAYMENT_TABLE_HEADERS_CONFIG,
      rowActions: ADVANCE_PAYMENT_TABLE_ROW_ACTIONS_CONFIG,
    };
  }
  const rowActions = ADVANCE_PAYMENT_TABLE_ROW_ACTIONS_CONFIG.map(action =>
    action.id === EButtonActionType.CLOSE_ADVANCE
      ? {
          ...action,
          tooltip: ADVANCE_SIDE_TEXT[EDocContext.SALES].closeTooltip,
        }
      : action
  );
  // Record Receipt sits right after Reject: approve, then the money comes in, then close.
  const rejectIndex = rowActions.findIndex(
    action => action.id === EButtonActionType.REJECT
  );
  rowActions.splice(rejectIndex + 1, 0, RECORD_ADVANCE_RECEIPT_ROW_ACTION);
  return {
    tableConfig: {
      ...ADVANCE_PAYMENT_TABLE_CONFIG,
      emptyMessage: 'No contractor advance found.',
    },
    headers: ADVANCE_PAYMENT_TABLE_HEADERS_CONFIG,
    rowActions,
  };
}
