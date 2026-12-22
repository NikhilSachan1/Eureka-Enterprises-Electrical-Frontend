import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { COMMON_ROW_ACTIONS } from '@shared/config';
import { COMMON_PAGE_HEADER_ACTIONS } from '@shared/config/common-page-header-actions.config';
import { ICONS } from '@shared/constants';
import {
  EButtonSeverity,
  EDataType,
  IDataTableConfig,
  IDataTableHeaderConfig,
  IEnhancedTableConfig,
  IPageHeaderConfig,
  ITableActionConfig,
} from '@shared/types';
import { RESIGNATION_TEXT } from '../../constants/resignation.constants';
import { EResignationHeaderAction } from '../../types/resignation.enum';
import { IResignationGetBaseResponseDto } from '../../types/resignation.dto';
import {
  changeBlockReason,
  decideBlockReason,
} from '../../utils/resignation.util';

export const RESIGNATION_PAGE_HEADER_CONFIG: Partial<IPageHeaderConfig> = {
  title: RESIGNATION_TEXT.LIST.TITLE,
  subtitle: RESIGNATION_TEXT.LIST.SUBTITLE,
  showHeaderButton: true,
  headerButtonConfig: [
    {
      ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_1,
      label: RESIGNATION_TEXT.LIST.RECORD,
      actionName: EResignationHeaderAction.RECORD,
      permission: [APP_PERMISSION.RESIGNATION.MANAGE],
    },
    {
      ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_2,
      label: RESIGNATION_TEXT.LIST.TERMINATE,
      icon: ICONS.EMPLOYEE.TERMINATE,
      severity: EButtonSeverity.DANGER,
      actionName: EResignationHeaderAction.TERMINATE,
      permission: [APP_PERMISSION.RESIGNATION.MANAGE],
    },
  ],
};

const RESIGNATION_TABLE_CONFIG: Partial<IDataTableConfig> = {
  emptyMessage: 'No resignation found.',
};

const RESIGNATION_TABLE_HEADER_CONFIG: Partial<IDataTableHeaderConfig>[] = [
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
  { field: 'type', header: 'Type', showSort: false },
  {
    field: 'submittedOn',
    header: 'Recorded On',
    bodyTemplate: EDataType.DATE,
    dataType: EDataType.DATE,
    showSort: true,
    serverSideFilterAndSortConfig: { sortField: 'submittedOn' },
  },
  { field: 'reason', header: 'Reason', showSort: false },
  {
    field: 'lastDay',
    header: 'Last Day',
    bodyTemplate: EDataType.TEXT_WITH_SUBTITLE,
    subtitle: { field: 'lastDayInfo' },
    showSort: true,
    serverSideFilterAndSortConfig: { sortField: 'lastWorkingDate' },
  },
  {
    field: 'notice',
    header: 'Notice Period',
    bodyTemplate: EDataType.TEXT_WITH_SUBTITLE,
    subtitle: { field: 'noticeInfo' },
    showSort: false,
  },
  {
    field: 'status',
    header: 'Status',
    bodyTemplate: EDataType.STATUS,
    showSort: false,
  },
];

/** Shown but disabled, with the reason as its tooltip. */
const disabledFor = (
  reasonOf: (record: IResignationGetBaseResponseDto) => string | undefined
): Pick<
  ITableActionConfig<IResignationGetBaseResponseDto>,
  'disableWhen' | 'disableReason'
> => ({
  disableWhen: record => !!reasonOf(record),
  disableReason: reasonOf,
});

const RESIGNATION_TABLE_ROW_ACTIONS_CONFIG: Partial<
  ITableActionConfig<IResignationGetBaseResponseDto>
>[] = [
  {
    ...COMMON_ROW_ACTIONS.VIEW,
    tooltip: 'View details and letter',
    permission: [APP_PERMISSION.RESIGNATION.TABLE_VIEW],
  },
  {
    ...COMMON_ROW_ACTIONS.APPROVE,
    tooltip: 'Accept',
    permission: [APP_PERMISSION.RESIGNATION.MANAGE],
    ...disabledFor(decideBlockReason),
  },
  {
    ...COMMON_ROW_ACTIONS.REJECT,
    permission: [APP_PERMISSION.RESIGNATION.MANAGE],
    ...disabledFor(decideBlockReason),
  },
  {
    ...COMMON_ROW_ACTIONS.EDIT,
    tooltip: 'Change last working day',
    permission: [APP_PERMISSION.RESIGNATION.MANAGE],
    ...disabledFor(changeBlockReason),
  },
  {
    ...COMMON_ROW_ACTIONS.CANCEL,
    tooltip: 'Cancel exit (employee stays)',
    permission: [APP_PERMISSION.RESIGNATION.MANAGE],
    ...disabledFor(changeBlockReason),
  },
];

export const RESIGNATION_TABLE_ENHANCED_CONFIG: IEnhancedTableConfig<IResignationGetBaseResponseDto> =
  {
    tableConfig: RESIGNATION_TABLE_CONFIG,
    headers: RESIGNATION_TABLE_HEADER_CONFIG,
    rowActions: RESIGNATION_TABLE_ROW_ACTIONS_CONFIG,
    bulkActions: [],
  };
