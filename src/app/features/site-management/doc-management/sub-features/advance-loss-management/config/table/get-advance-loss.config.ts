import { COMMON_ROW_ACTIONS } from '@shared/config';
import {
  EDataType,
  IDataTableConfig,
  IDataTableHeaderConfig,
  IEnhancedTableConfig,
  ITableActionConfig,
} from '@shared/types';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { IAdvanceLossGetBaseResponseDto } from '../../types/advance-loss.dto';
import {
  advanceLossApproveDisableReason,
  advanceLossDeleteDisableReason,
  advanceLossRejectDisableReason,
  shouldDisableAdvanceLossApprove,
  shouldDisableAdvanceLossDelete,
  shouldDisableAdvanceLossReject,
} from '../../utils/advance-loss-table-row.util';

const ADVANCE_LOSS_TABLE_HEADERS: Partial<IDataTableHeaderConfig>[] = [
  {
    field: 'docWorkspaceContext',
    header: 'Workspace overview',
    bodyTemplate: EDataType.TEXT,
    customTemplateKey: 'docWorkspaceContext',
    showSort: false,
  },
  {
    field: 'documentReferenceHierarchy',
    header: 'Doc reference',
    bodyTemplate: EDataType.TEXT,
    customTemplateKey: 'advanceLossDocReference',
    showSort: false,
  },
  {
    field: 'lossDate',
    header: 'Loss',
    bodyTemplate: EDataType.TEXT,
    customTemplateKey: 'advanceLossDetail',
    serverSideFilterAndSortConfig: { sortField: 'lossDate' },
  },
  {
    field: 'fileKeys',
    header: 'Proof',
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

const ADVANCE_LOSS_TABLE_ROW_ACTIONS_CONFIG: Partial<
  ITableActionConfig<IAdvanceLossGetBaseResponseDto>
>[] = [
  {
    ...COMMON_ROW_ACTIONS.APPROVE,
    tooltip: 'Approve loss',
    disableWhen: shouldDisableAdvanceLossApprove,
    disableReason: advanceLossApproveDisableReason,
    permission: [APP_PERMISSION.ADVANCE_PAYMENT_DOC.LOSS_APPROVE],
  },
  {
    ...COMMON_ROW_ACTIONS.REJECT,
    tooltip: 'Reject loss (reverses it if approved)',
    disableWhen: shouldDisableAdvanceLossReject,
    disableReason: advanceLossRejectDisableReason,
    permission: [APP_PERMISSION.ADVANCE_PAYMENT_DOC.LOSS_REJECT],
  },
  {
    ...COMMON_ROW_ACTIONS.DELETE,
    tooltip: 'Delete loss',
    disableWhen: shouldDisableAdvanceLossDelete,
    disableReason: advanceLossDeleteDisableReason,
    permission: [APP_PERMISSION.ADVANCE_PAYMENT_DOC.LOSS_DELETE],
  },
];

/** Sales side: the same rows are contractor advance kept (retained), so the words change. */
const RETAINED_TEXT: Record<string, string> = {
  lossDate: 'Retained',
  approve: 'Approve retained',
  reject: 'Reject retained (reverses it if approved)',
  delete: 'Delete retained',
};

export function createAdvanceLossTableEnhancedConfig(
  side?: EDocContext
): IEnhancedTableConfig<IAdvanceLossGetBaseResponseDto> {
  const isRetained = side === EDocContext.SALES;
  return {
    tableConfig: {
      emptyMessage: isRetained
        ? 'Nothing retained yet. Book it from the advance row → Close Balance → Retained.'
        : 'No loss yet. Book one from the advance row → Close Balance → Loss.',
    } satisfies Partial<IDataTableConfig>,
    headers: isRetained
      ? ADVANCE_LOSS_TABLE_HEADERS.map(header =>
          header.field === 'lossDate'
            ? { ...header, header: RETAINED_TEXT['lossDate'] }
            : header
        )
      : ADVANCE_LOSS_TABLE_HEADERS,
    rowActions: isRetained
      ? ADVANCE_LOSS_TABLE_ROW_ACTIONS_CONFIG.map(action => ({
          ...action,
          tooltip: RETAINED_TEXT[String(action.id)] ?? action.tooltip,
        }))
      : ADVANCE_LOSS_TABLE_ROW_ACTIONS_CONFIG,
  };
}
