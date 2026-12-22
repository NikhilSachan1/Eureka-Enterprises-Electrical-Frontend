import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { LOGIN_AS_ROW_ACTION } from '@features/auth-management/config/impersonate.config';
import { IEmployeeGetResponseDto } from '@features/employee-management/types/employee.dto';
import { EEmployeeStatus } from '@features/employee-management/types/employee.types';
import { EMPLOYEE_REJOIN_TEXT } from '@features/employee-management/constants';
import { COMMON_BULK_ACTIONS, COMMON_ROW_ACTIONS } from '@shared/config';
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

const EMPLOYEE_TABLE_CONFIG: Partial<IDataTableConfig> = {
  emptyMessage: 'No employee record found.',
  emptyMessageDescription:
    "You don't have any employee record yet. Please add a employee record first.",
};

const EMPLOYEE_DISABLED_TOOLTIP = {
  idCard: 'ID cards are only available for employees with Active status.',
  sendPasswordLink:
    'Password link can only be sent to employees with Active status.',
  resetPassword: 'Password can only be reset for employees with Active status.',
  deleteWithOpenExit:
    'Their resignation or full and final is still running. Close or cancel it before deleting.',
} as const;

const EMPLOYEE_TABLE_HEADER_CONFIG: Partial<IDataTableHeaderConfig>[] = [
  {
    field: 'employeeName',
    header: 'Employee Name',
    bodyTemplate: EDataType.TEXT_WITH_SUBTITLE,
    subtitle: { field: 'employeeCode' },
    showImage: true,
    dummyImageField: 'employeeName',
    primaryFieldHighlight: true,
    serverSideFilterAndSortConfig: {
      sortField: 'firstName',
    },
  },
  {
    field: 'email',
    header: 'Email ID',
    bodyTemplate: EDataType.EMAIL,
    showSort: false,
  },
  {
    field: 'contactNumber',
    header: 'Contact Number',
    bodyTemplate: EDataType.PHONE,
    showSort: false,
  },
  {
    field: 'employeeType',
    header: 'Employee Type',
    bodyTemplate: EDataType.TEXT,
    showSort: false,
  },
  {
    field: 'designation',
    header: 'Designation',
    bodyTemplate: EDataType.TEXT,
    showSort: false,
  },
  {
    field: 'dateOfJoining',
    header: 'Joining Date',
    bodyTemplate: EDataType.DATE,
    dataType: EDataType.DATE,
    showSort: false,
  },
  {
    field: 'status',
    header: 'Status',
    bodyTemplate: EDataType.STATUS,
    showSort: false,
  },
];

const EMPLOYEE_TABLE_ROW_ACTIONS_CONFIG: Partial<
  ITableActionConfig<IEmployeeGetResponseDto['records'][number]>
>[] = [
  {
    ...COMMON_ROW_ACTIONS.VIEW,
    tooltip: 'View Employee profile',
    permission: [APP_PERMISSION.EMPLOYEE.VIEW_DETAIL],
  },
  {
    id: EButtonActionType.ID_CARD,
    tooltip: 'Digital ID Card',
    permission: [APP_PERMISSION.EMPLOYEE.ID_CARD],
    disableWhen: (record: IEmployeeGetResponseDto['records'][number]) =>
      record.status !== EEmployeeStatus.ACTIVE,
    disableReason: () => EMPLOYEE_DISABLED_TOOLTIP.idCard,
  },
  LOGIN_AS_ROW_ACTION,
  {
    id: EButtonActionType.SEND_PASSWORD_LINK,
    tooltip: 'Send Password Link',
    permission: [APP_PERMISSION.EMPLOYEE.SEND_PASSWORD_LINK],
    disableWhen: (record: IEmployeeGetResponseDto['records'][number]) =>
      record.status !== EEmployeeStatus.ACTIVE,
    disableReason: () => EMPLOYEE_DISABLED_TOOLTIP.sendPasswordLink,
  },
  {
    id: EButtonActionType.RESET_PASSWORD,
    tooltip: 'Reset Password',
    permission: [APP_PERMISSION.EMPLOYEE.RESET_PASSWORD],
    disableWhen: (record: IEmployeeGetResponseDto['records'][number]) =>
      record.status !== EEmployeeStatus.ACTIVE,
    disableReason: () => EMPLOYEE_DISABLED_TOOLTIP.resetPassword,
  },
  {
    ...COMMON_ROW_ACTIONS.EDIT,
    tooltip: 'Edit Employee',
    permission: [APP_PERMISSION.EMPLOYEE.EDIT],
  },
  {
    // Rejoin only: an active employee is archived by closing their Full and Final.
    id: EButtonActionType.CHANGE_STATUS,
    tooltip: EMPLOYEE_REJOIN_TEXT.TOOLTIP,
    icon: ICONS.EMPLOYEE.REJOIN,
    severity: EButtonSeverity.SUCCESS,
    permission: [APP_PERMISSION.EMPLOYEE.CHANGE_STATUS],
    disableWhen: (record: IEmployeeGetResponseDto['records'][number]) =>
      record.status === EEmployeeStatus.ACTIVE,
    disableReason: () => EMPLOYEE_REJOIN_TEXT.ACTIVE_REASON,
  },
  {
    ...COMMON_ROW_ACTIONS.DELETE,
    // Active too: the delete checks that nothing is allocated or pending.
    tooltip: 'Delete Employee',
    permission: [APP_PERMISSION.EMPLOYEE.DELETE],
    disableWhen: (record: IEmployeeGetResponseDto['records'][number]) =>
      record.hasOpenExit,
    disableReason: () => EMPLOYEE_DISABLED_TOOLTIP.deleteWithOpenExit,
  },
];

const EMPLOYEE_TABLE_BULK_ACTIONS_CONFIG: Partial<
  ITableActionConfig<IEmployeeGetResponseDto['records'][number]>
>[] = [
  {
    ...COMMON_BULK_ACTIONS.DELETE,
    tooltip: 'Delete Selected Employee',
    permission: [APP_PERMISSION.EMPLOYEE.DELETE],
    disableWhen: (record: IEmployeeGetResponseDto['records'][number]) =>
      record.hasOpenExit,
    disableReason: () => EMPLOYEE_DISABLED_TOOLTIP.deleteWithOpenExit,
  },
  {
    id: EButtonActionType.SEND_PASSWORD_LINK,
    tooltip: 'Send Password Link to Selected',
    label: 'Send Password Link',
    permission: [APP_PERMISSION.EMPLOYEE.SEND_PASSWORD_LINK],
    disableWhen: (record: IEmployeeGetResponseDto['records'][number]) =>
      record.status !== EEmployeeStatus.ACTIVE,
    disableReason: () => EMPLOYEE_DISABLED_TOOLTIP.sendPasswordLink,
  },
];

export const EMPLOYEE_TABLE_ENHANCED_CONFIG: IEnhancedTableConfig<
  IEmployeeGetResponseDto['records'][number]
> = {
  tableConfig: EMPLOYEE_TABLE_CONFIG,
  headers: EMPLOYEE_TABLE_HEADER_CONFIG,
  rowActions: EMPLOYEE_TABLE_ROW_ACTIONS_CONFIG,
  bulkActions: EMPLOYEE_TABLE_BULK_ACTIONS_CONFIG,
};
