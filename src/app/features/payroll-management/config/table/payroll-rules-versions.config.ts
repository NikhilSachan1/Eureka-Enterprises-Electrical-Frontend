import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { IPayrollRulesVersionRow } from '@features/payroll-management/types/payroll.interface';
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

const LOCKED_REASON = (row: IPayrollRulesVersionRow): string | undefined =>
  row.editable
    ? undefined
    : row.payrollCount
      ? 'Locked: payroll has been run under this version'
      : 'Only an upcoming version can be changed';

export const PAYROLL_RULES_VERSIONS_TABLE_CONFIG: Partial<IDataTableConfig> = {
  showCheckbox: false,
  emptyMessage:
    'No payroll rules yet. Add a rules version to start running payroll.',
};

export const PAYROLL_RULES_VERSIONS_TABLE_HEADER_CONFIG: Partial<IDataTableHeaderConfig>[] =
  [
    {
      field: 'effectiveFrom',
      header: 'Effective From',
      bodyTemplate: EDataType.DATE,
      dataType: EDataType.DATE,
      primaryFieldHighlight: true,
      showSort: false,
      showFilter: false,
    },
    {
      field: 'effectiveTo',
      header: 'Effective To',
      customTemplateKey: 'effectiveTo',
      showSort: false,
      showFilter: false,
    },
    {
      field: 'status',
      header: 'Status',
      customTemplateKey: 'status',
      showSort: false,
      showFilter: false,
    },
    {
      field: 'payrollCount',
      header: 'Used by Payroll',
      customTemplateKey: 'payrollCount',
      showSort: false,
      showFilter: false,
    },
    {
      field: 'addedBy',
      header: 'Added By',
      bodyTemplate: EDataType.TEXT_WITH_SUBTITLE,
      subtitle: { field: 'createdAt', bodyTemplate: EDataType.DATE },
      showSort: false,
      showFilter: false,
    },
  ];

export const PAYROLL_RULES_VERSIONS_ROW_ACTIONS_CONFIG: Partial<
  ITableActionConfig<IPayrollRulesVersionRow>
>[] = [
  {
    ...COMMON_ROW_ACTIONS.VIEW,
    tooltip: 'View Rules',
  },
  {
    id: EButtonActionType.APPLY_PAYROLL_RULES,
    icon: ICONS.COMMON.SYNC,
    severity: EButtonSeverity.INFO,
    tooltip: 'Apply to All Salary Structures',
    permission: [APP_PERMISSION.PAYROLL_RULES.APPLY],
    disableWhen: row => row.status === 'PAST',
    disableReason: row =>
      row.status === 'PAST'
        ? 'This version is no longer in force; apply the current or an upcoming one'
        : undefined,
  },
  {
    id: EButtonActionType.ADD,
    icon: ICONS.COMMON.COPY,
    severity: EButtonSeverity.SECONDARY,
    tooltip: 'Copy as New Version',
    permission: [APP_PERMISSION.PAYROLL_RULES.MANAGE],
  },
  {
    ...COMMON_ROW_ACTIONS.EDIT,
    tooltip: 'Edit Version',
    permission: [APP_PERMISSION.PAYROLL_RULES.MANAGE],
    disableWhen: row => !row.editable,
    disableReason: LOCKED_REASON,
  },
  {
    ...COMMON_ROW_ACTIONS.DELETE,
    tooltip: 'Remove Version',
    permission: [APP_PERMISSION.PAYROLL_RULES.MANAGE],
    disableWhen: row => !row.editable,
    disableReason: LOCKED_REASON,
  },
];

export const PAYROLL_RULES_VERSIONS_TABLE_ENHANCED_CONFIG: IEnhancedTableConfig<IPayrollRulesVersionRow> =
  {
    tableConfig: PAYROLL_RULES_VERSIONS_TABLE_CONFIG,
    headers: PAYROLL_RULES_VERSIONS_TABLE_HEADER_CONFIG,
    rowActions: PAYROLL_RULES_VERSIONS_ROW_ACTIONS_CONFIG,
  };
