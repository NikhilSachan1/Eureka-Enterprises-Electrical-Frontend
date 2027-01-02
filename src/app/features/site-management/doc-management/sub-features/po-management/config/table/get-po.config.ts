import { COMMON_ROW_ACTIONS } from '@shared/config';
import {
  EButtonActionType,
  EDataType,
  IDataTableConfig,
  IDataTableHeaderConfig,
  IEnhancedTableConfig,
  ITableActionConfig,
} from '@shared/types';
import {
  isNotRecordCreator,
  recordCreatorDisableReason,
} from '@shared/utility';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { IPoGetBaseResponseDto, IPoGetResponseDto } from '../../types/po.dto';
import {
  PO_ROW_ACTION_DISABLE_REASON,
  poApproveDisableReason,
  poRejectDisableReason,
  poUnlockGrantDisableReason,
  poUnlockRequestDisableReason,
  poUnlockRequestRejectDisableReason,
  shouldDisablePoApprove,
  shouldDisablePoEditOrDelete,
  shouldDisablePoReject,
  shouldDisablePoUnlockGrant,
  shouldDisablePoUnlockRequest,
  shouldDisablePoUnlockRequestReject,
} from '../../utils/po-table-row.util';

export const PO_TABLE_CONFIG: Partial<IDataTableConfig> = {
  emptyMessage: 'No PO record found.',
};

export const PO_TABLE_HEADERS_CONFIG: Partial<IDataTableHeaderConfig>[] = [
  {
    field: 'docWorkspaceContext',
    header: 'Workspace overview',
    bodyTemplate: EDataType.TEXT,
    customTemplateKey: 'docWorkspaceContext',
    showSort: false,
  },
  {
    field: 'workspaceDocumentStatus',
    header: 'Doc status',
    bodyTemplate: EDataType.TEXT,
    customTemplateKey: 'workspaceDocumentStatus',
    columnStyleClass: 'project-doc-status-col',
    showSort: false,
    permission: [APP_PERMISSION.UI.PROJECT.DOCUMENT_STATUS],
  },
  {
    field: 'poNumber',
    header: 'PO Number',
    bodyTemplate: EDataType.TEXT,
    serverSideFilterAndSortConfig: { sortField: 'poNumber' },
  },
  {
    field: 'poDate',
    header: 'PO Date',
    bodyTemplate: EDataType.DATE,
    dataType: EDataType.DATE,
    serverSideFilterAndSortConfig: {
      sortField: 'poDate',
    },
  },
  {
    field: 'poTypeLabel',
    header: 'PO Type',
    bodyTemplate: EDataType.TEXT,
    showSort: false,
  },
  {
    field: 'totalAmount',
    header: 'Amounts',
    bodyTemplate: EDataType.TEXT,
    customTemplateKey: 'poAmountBreakdown',
    showSort: false,
  },
  {
    field: 'invoicedTotal',
    header: 'Invoice & payment',
    bodyTemplate: EDataType.TEXT,
    customTemplateKey: 'poInvoicePaymentSummary',
    showSort: false,
  },
  {
    field: 'fileKeys',
    header: 'Attachments',
    bodyTemplate: EDataType.ATTACHMENTS,
    showSort: false,
    showFilter: false,
    enableAttachmentGallery: false,
  },
  {
    field: 'approvalStatus',
    header: 'Approval Status',
    bodyTemplate: EDataType.STATUS,
    showSort: false,
  },
  {
    field: 'isLocked',
    header: 'Lock status',
    bodyTemplate: EDataType.TEXT,
    customTemplateKey: 'poLockStatus',
    showSort: false,
  },
];

const buildPoTableRowActionsConfig = (
  loggedInUserId: string | undefined | null
): Partial<ITableActionConfig<IPoGetResponseDto['records'][number]>>[] => [
  {
    ...COMMON_ROW_ACTIONS.VIEW,
    tooltip: 'View PO Details',
    permission: [APP_PERMISSION.PO_DOC.VIEW_DETAIL],
  },
  {
    ...COMMON_ROW_ACTIONS.EDIT,
    tooltip: 'Edit PO',
    disableWhen: (row: IPoGetBaseResponseDto) =>
      isNotRecordCreator(row.createdBy, loggedInUserId) ||
      shouldDisablePoEditOrDelete(row),
    disableReason: (row: IPoGetBaseResponseDto) =>
      recordCreatorDisableReason('PO', row.createdBy, loggedInUserId) ??
      (shouldDisablePoEditOrDelete(row)
        ? PO_ROW_ACTION_DISABLE_REASON.lockedNoEdit
        : undefined),
    permission: [APP_PERMISSION.PO_DOC.EDIT],
  },
  {
    ...COMMON_ROW_ACTIONS.DELETE,
    tooltip: 'Delete PO',
    disableWhen: (row: IPoGetBaseResponseDto) =>
      isNotRecordCreator(row.createdBy, loggedInUserId) ||
      shouldDisablePoEditOrDelete(row),
    disableReason: (row: IPoGetBaseResponseDto) =>
      recordCreatorDisableReason('PO', row.createdBy, loggedInUserId) ??
      (shouldDisablePoEditOrDelete(row)
        ? PO_ROW_ACTION_DISABLE_REASON.lockedNoDelete
        : undefined),
    permission: [APP_PERMISSION.PO_DOC.DELETE],
  },
  {
    ...COMMON_ROW_ACTIONS.APPROVE,
    tooltip: 'Approve PO',
    disableWhen: shouldDisablePoApprove,
    disableReason: poApproveDisableReason,
    permission: [APP_PERMISSION.PO_DOC.APPROVE],
  },
  {
    ...COMMON_ROW_ACTIONS.REJECT,
    tooltip: 'Reject PO',
    disableWhen: shouldDisablePoReject,
    disableReason: poRejectDisableReason,
    permission: [APP_PERMISSION.PO_DOC.REJECT],
  },
  {
    id: EButtonActionType.UNLOCK_REQUEST,
    tooltip: 'Request unlock PO',
    disableWhen: shouldDisablePoUnlockRequest,
    disableReason: poUnlockRequestDisableReason,
    permission: [APP_PERMISSION.PO_DOC.UNLOCK],
  },
  {
    id: EButtonActionType.UNLOCK_GRANT,
    tooltip: 'Grant unlock PO',
    disableWhen: shouldDisablePoUnlockGrant,
    disableReason: poUnlockGrantDisableReason,
    permission: [APP_PERMISSION.PO_DOC.UNLOCK_GRANT],
  },
  {
    id: EButtonActionType.UNLOCK_REQUEST_REJECT,
    tooltip: 'Reject unlock request',
    disableWhen: shouldDisablePoUnlockRequestReject,
    disableReason: poUnlockRequestRejectDisableReason,
    permission: [APP_PERMISSION.PO_DOC.UNLOCK_REQUEST_REJECT],
  },
];

export function createPoTableEnhancedConfig(
  loggedInUserId: string | undefined | null
): IEnhancedTableConfig<IPoGetResponseDto['records'][number]> {
  return {
    tableConfig: PO_TABLE_CONFIG,
    headers: PO_TABLE_HEADERS_CONFIG,
    rowActions: buildPoTableRowActionsConfig(loggedInUserId),
  };
}
