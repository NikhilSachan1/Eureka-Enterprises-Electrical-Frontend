import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { COMMON_ROW_ACTIONS } from '@shared/config';
import { COMMON_PAGE_HEADER_ACTIONS } from '@shared/config/common-page-header-actions.config';
import { ICONS } from '@shared/constants';
import {
  EDataType,
  IDataTableConfig,
  IDataTableHeaderConfig,
  IEnhancedTableConfig,
  IPageHeaderConfig,
  ITableActionConfig,
} from '@shared/types';
import { FINAL_SETTLEMENT_TEXT } from '../../constants/final-settlement.constants';
import { IFinalSettlementDto } from '../../types/final-settlement.dto';
import { cancelBlockReason } from '../../utils/final-settlement.util';

const { MANAGE, TABLE_VIEW } = APP_PERMISSION.FINAL_SETTLEMENT;

export const FINAL_SETTLEMENT_PAGE_HEADER_CONFIG: Partial<IPageHeaderConfig> = {
  title: FINAL_SETTLEMENT_TEXT.LIST.TITLE,
  subtitle: FINAL_SETTLEMENT_TEXT.LIST.SUBTITLE,
  showHeaderButton: true,
  headerButtonConfig: [
    {
      ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_1,
      label: FINAL_SETTLEMENT_TEXT.LIST.START,
      permission: [MANAGE],
    },
  ],
};

/** One settlement, step by step. */
export const SETTLEMENT_PAGE_HEADER_CONFIG: Partial<IPageHeaderConfig> = {
  title: FINAL_SETTLEMENT_TEXT.LIST.TITLE,
};

const FINAL_SETTLEMENT_TABLE_CONFIG: Partial<IDataTableConfig> = {
  emptyMessage: 'No full and final settlement found.',
};

const FINAL_SETTLEMENT_TABLE_HEADER_CONFIG: Partial<IDataTableHeaderConfig>[] =
  [
    {
      field: 'employeeName',
      header: 'Employee',
      icon: ICONS.COMMON.USER,
      showImage: true,
      dummyImageField: 'employeeName',
      bodyTemplate: EDataType.TEXT_WITH_SUBTITLE,
      subtitle: { field: 'employeeInfo' },
      primaryFieldHighlight: true,
      showSort: false,
    },
    { field: 'exitType', header: 'Exit', showSort: false },
    {
      field: 'lastWorkingDate',
      header: 'Last Working Day',
      bodyTemplate: EDataType.DATE,
      dataType: EDataType.DATE,
      showSort: true,
      serverSideFilterAndSortConfig: { sortField: 'lastWorkingDate' },
    },
    {
      field: 'netAmount',
      header: 'Net Amount',
      align: 'right',
      bodyTemplate: EDataType.TEXT_WITH_SUBTITLE,
      subtitle: { field: 'netInfo' },
      showSort: false,
    },
    {
      field: 'status',
      header: 'Status',
      bodyTemplate: EDataType.STATUS,
      showSort: false,
    },
  ];

const FINAL_SETTLEMENT_TABLE_ROW_ACTIONS_CONFIG: Partial<
  ITableActionConfig<IFinalSettlementDto>
>[] = [
  {
    ...COMMON_ROW_ACTIONS.VIEW,
    tooltip: 'Open the settlement, step by step',
    permission: [TABLE_VIEW],
  },
  {
    ...COMMON_ROW_ACTIONS.CANCEL,
    permission: [MANAGE],
    disableWhen: record => !!cancelBlockReason(record),
    disableReason: cancelBlockReason,
  },
];

export const FINAL_SETTLEMENT_TABLE_ENHANCED_CONFIG: IEnhancedTableConfig<IFinalSettlementDto> =
  {
    tableConfig: FINAL_SETTLEMENT_TABLE_CONFIG,
    headers: FINAL_SETTLEMENT_TABLE_HEADER_CONFIG,
    rowActions: FINAL_SETTLEMENT_TABLE_ROW_ACTIONS_CONFIG,
    bulkActions: [],
  };
