import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { IFoodAllowanceRow } from '@features/payroll-management/types/payroll.dto';
import { COMMON_ROW_ACTIONS } from '@shared/config';
import {
  EDataType,
  IDataTableConfig,
  IDataTableHeaderConfig,
  IEnhancedTableConfig,
  ITableActionConfig,
} from '@shared/types';

export const FOOD_ALLOWANCE_TABLE_CONFIG: Partial<IDataTableConfig> = {
  showCheckbox: false,
  emptyMessage: 'No employee records found.',
};

export const FOOD_ALLOWANCE_TABLE_HEADER_CONFIG: Partial<IDataTableHeaderConfig>[] =
  [
    {
      field: 'employeeName',
      header: 'Employee Name',
      bodyTemplate: EDataType.TEXT_WITH_SUBTITLE,
      subtitle: { field: 'employeeId' },
      showImage: true,
      dummyImageField: 'employeeName',
      primaryFieldHighlight: true,
    },
    {
      field: 'designation',
      header: 'Designation',
      bodyTemplate: EDataType.TEXT,
      showSort: false,
    },
    {
      field: 'monthlyAmount',
      header: 'Monthly Amount',
      bodyTemplate: EDataType.CURRENCY,
      dataType: EDataType.CURRENCY,
      showSort: false,
    },
  ];

export const FOOD_ALLOWANCE_TABLE_ROW_ACTIONS_CONFIG: Partial<
  ITableActionConfig<IFoodAllowanceRow>
>[] = [
  {
    ...COMMON_ROW_ACTIONS.EDIT,
    tooltip: 'Edit Food Allowance',
    permission: [APP_PERMISSION.FOOD_ALLOWANCE.EDIT],
  },
  {
    ...COMMON_ROW_ACTIONS.VIEW,
    tooltip: 'View Change History',
    permission: [APP_PERMISSION.FOOD_ALLOWANCE.TABLE_VIEW],
  },
];

export const FOOD_ALLOWANCE_TABLE_ENHANCED_CONFIG: IEnhancedTableConfig<IFoodAllowanceRow> =
  {
    tableConfig: FOOD_ALLOWANCE_TABLE_CONFIG,
    headers: FOOD_ALLOWANCE_TABLE_HEADER_CONFIG,
    rowActions: FOOD_ALLOWANCE_TABLE_ROW_ACTIONS_CONFIG,
  };
