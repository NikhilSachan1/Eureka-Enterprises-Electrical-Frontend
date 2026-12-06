import { IPayslipGetResponseDto } from '@features/payroll-management/types/payroll.dto';
import { COMMON_BULK_ACTIONS, COMMON_ROW_ACTIONS } from '@shared/config';
import {
  IPayslipAttendanceItemConfig,
  IPayslipSalaryLineConfig,
} from '@features/payroll-management/types/payroll.interface';
import {
  EButtonActionType,
  EButtonSeverity,
  EDataType,
  IDataTableConfig,
  IDataTableHeaderConfig,
  IEnhancedTableConfig,
  ITableActionConfig,
} from '@shared/types';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { ICONS } from '@shared/constants';
import {
  payslipApproveBlockReason,
  payslipBulkBlockReason,
  payslipCancelBlockReason,
  payslipEditBlockReason,
  payslipEditPaymentBlockReason,
  payslipPaidBlockReason,
  payslipRegenerateBlockReason,
} from '@features/payroll-management/shared/utils/payslip-action.util';

export const PAYSLIP_TABLE_CONFIG: Partial<IDataTableConfig> = {
  emptyMessage: 'No payslip record found.',
};

export const PAYSLIP_TABLE_HEADER_CONFIG: Partial<IDataTableHeaderConfig>[] = [
  {
    field: 'employeeName',
    header: 'Employee Name',
    bodyTemplate: EDataType.TEXT_WITH_SUBTITLE,
    subtitle: { field: 'employeeCode' },
    showImage: true,
    dummyImageField: 'employeeName',
    primaryFieldHighlight: true,
    serverSideFilterAndSortConfig: {
      sortField: 'userName',
      filterField: 'employeeName',
    },
    permission: [APP_PERMISSION.UI.PAYROLL.TABLE_EMPLOYEE_NAME],
  },
  {
    field: 'period',
    header: 'Period',
    bodyTemplate: EDataType.TEXT,
    showSort: false,
    serverSideFilterAndSortConfig: {
      sortField: 'monthYear',
      filterField: 'monthYear',
    },
  },
  {
    field: 'attendanceDetails',
    header: 'Attendance Details',
    customTemplateKey: 'attendanceDetails',
    showSort: false,
  },
  {
    field: 'salaryDetails',
    header: 'Salary',
    customTemplateKey: 'salaryDetails',
    showSort: false,
    showFilter: false,
  },
  {
    field: 'statusTimeline',
    header: 'Timeline',
    customTemplateKey: 'statusTimeline',
    columnStyleClass: 'cell-allow-wrap',
    showSort: false,
    showFilter: false,
  },
  {
    field: 'viewPayslip',
    header: 'View Payslip',
    bodyTemplate: EDataType.ATTACHMENTS,
    showSort: false,
    showFilter: false,
    enableAttachmentGallery: false,
  },
];

type TPayslipRow = IPayslipGetResponseDto['records'][number];
type TPayslipAction = Partial<ITableActionConfig<TPayslipRow>>;

/** disableWhen / disableReason pair from one block-reason rule. */
function rowRule(
  reasonOf: typeof payslipEditBlockReason,
  loggedInUserId: string | null | undefined
): Pick<TPayslipAction, 'disableWhen' | 'disableReason'> {
  return {
    disableWhen: (row: TPayslipRow) => !!reasonOf(row, loggedInUserId),
    disableReason: (row: TPayslipRow) => reasonOf(row, loggedInUserId),
  };
}

function bulkRule(
  reasonOf: typeof payslipEditBlockReason,
  loggedInUserId: string | null | undefined
): Pick<TPayslipAction, 'disableWhen' | 'bulkDisableReason'> {
  return {
    disableWhen: (row: TPayslipRow) => !!reasonOf(row, loggedInUserId),
    bulkDisableReason: (rows: TPayslipRow[]) =>
      payslipBulkBlockReason(rows, reasonOf, loggedInUserId),
  };
}

export function buildPayslipTableRowActionsConfig(
  loggedInUserId: string | null | undefined
): TPayslipAction[] {
  return [
    {
      id: EButtonActionType.WORKFLOW_JOURNEY,
      icon: ICONS.COMMON.HISTORY,
      tooltip: 'Activity Timeline',
      severity: EButtonSeverity.INFO,
    },
    {
      ...COMMON_ROW_ACTIONS.EDIT,
      tooltip: 'Edit Payslip',
      permission: [APP_PERMISSION.PAYROLL.EDIT],
      ...rowRule(payslipEditBlockReason, loggedInUserId),
    },
    {
      ...COMMON_ROW_ACTIONS.APPROVE,
      tooltip: 'Approve Payslip',
      permission: [APP_PERMISSION.PAYROLL.APPROVE],
      ...rowRule(payslipApproveBlockReason, loggedInUserId),
    },
    {
      id: EButtonActionType.PAID,
      tooltip: 'Mark as Paid',
      permission: [APP_PERMISSION.PAYROLL.PAID],
      ...rowRule(payslipPaidBlockReason, loggedInUserId),
    },
    {
      id: EButtonActionType.EDIT_PAYMENT,
      icon: ICONS.BANK.ACCOUNT,
      tooltip: 'Change Payment Details',
      severity: EButtonSeverity.SECONDARY,
      permission: [APP_PERMISSION.PAYROLL.PAID],
      ...rowRule(payslipEditPaymentBlockReason, loggedInUserId),
    },
    {
      ...COMMON_ROW_ACTIONS.CANCEL,
      tooltip: 'Cancel Payslip',
      permission: [APP_PERMISSION.PAYROLL.CANCEL],
      ...rowRule(payslipCancelBlockReason, loggedInUserId),
    },
    {
      id: EButtonActionType.GENERATE,
      tooltip: 'Generate Payslip Again',
      permission: [APP_PERMISSION.PAYROLL.GENERATE],
      ...rowRule(payslipRegenerateBlockReason, loggedInUserId),
    },
  ];
}

export function buildPayslipTableBulkActionsConfig(
  loggedInUserId: string | null | undefined
): TPayslipAction[] {
  return [
    {
      ...COMMON_BULK_ACTIONS.APPROVE,
      tooltip: 'Approve Selected Payslips',
      permission: [APP_PERMISSION.PAYROLL.APPROVE],
      ...bulkRule(payslipApproveBlockReason, loggedInUserId),
    },
    {
      id: EButtonActionType.PAID,
      tooltip: 'Mark Selected as Paid',
      label: 'Mark as Paid',
      permission: [APP_PERMISSION.PAYROLL.PAID],
      ...bulkRule(payslipPaidBlockReason, loggedInUserId),
    },
    {
      id: EButtonActionType.EDIT_PAYMENT,
      icon: ICONS.BANK.ACCOUNT,
      label: 'Change Payment Details',
      tooltip: 'Change bank / paid-on date of the selected paid payslips',
      severity: EButtonSeverity.SECONDARY,
      permission: [APP_PERMISSION.PAYROLL.PAID],
      ...bulkRule(payslipEditPaymentBlockReason, loggedInUserId),
    },
    {
      ...COMMON_BULK_ACTIONS.CANCEL,
      tooltip: 'Cancel Selected Payslips',
      permission: [APP_PERMISSION.PAYROLL.CANCEL],
      ...bulkRule(payslipCancelBlockReason, loggedInUserId),
    },
  ];
}

export function createPayslipTableEnhancedConfig(
  loggedInUserId: string | null | undefined
): IEnhancedTableConfig<TPayslipRow> {
  return {
    tableConfig: PAYSLIP_TABLE_CONFIG,
    headers: PAYSLIP_TABLE_HEADER_CONFIG,
    rowActions: buildPayslipTableRowActionsConfig(loggedInUserId),
    bulkActions: buildPayslipTableBulkActionsConfig(loggedInUserId),
  };
}

/** Order here is the order of the attendance bar slices and legend. */
export const PAYSLIP_ATTENDANCE_ITEMS_CONFIG: IPayslipAttendanceItemConfig[] = [
  {
    tone: 'present',
    label: 'Present',
    shortLabel: 'P',
    field: 'presentDays',
    inBar: true,
    hideWhenZero: false,
  },
  {
    tone: 'leave',
    label: 'Paid leave',
    shortLabel: 'L',
    field: 'paidLeaveDays',
    inBar: true,
    hideWhenZero: false,
  },
  {
    tone: 'holiday',
    label: 'Holidays',
    shortLabel: 'H',
    field: 'holidays',
    inBar: true,
    hideWhenZero: false,
  },
  {
    tone: 'absent',
    label: 'Absent',
    shortLabel: 'A',
    field: 'absentDays',
    inBar: true,
    hideWhenZero: false,
  },
  {
    tone: 'unpaid',
    label: 'Unpaid leave',
    shortLabel: 'UL',
    field: 'unpaidLeaveDays',
    inBar: true,
    hideWhenZero: true,
  },
  {
    tone: 'worked',
    label: 'Holiday worked',
    shortLabel: 'HW',
    field: 'holidaysWorked',
    inBar: false,
    hideWhenZero: true,
  },
];

/** Earnings shown in the salary cell; zero amounts are left out. */
export const PAYSLIP_EARNING_LINES_CONFIG: IPayslipSalaryLineConfig[] = [
  { label: 'Basic', field: 'basicProrated' },
  { label: 'HRA', field: 'hraProrated' },
  { label: 'Conveyance', field: 'conveyanceAllowanceProrated' },
  { label: 'Medical', field: 'medicalAllowanceProrated' },
  { label: 'Special', field: 'specialAllowanceProrated' },
  { label: 'Holiday bonus', field: 'holidayBonus' },
];

/** Employee deductions shown in the salary cell; zero amounts are left out. */
export const PAYSLIP_DEDUCTION_LINES_CONFIG: IPayslipSalaryLineConfig[] = [
  { label: 'PF', field: 'employeePf' },
  { label: 'ESIC', field: 'esic' },
];

/** Employer contributions (not taken from net pay). */
export const PAYSLIP_EMPLOYER_LINES_CONFIG: IPayslipSalaryLineConfig[] = [
  { label: 'Employer PF', field: 'employerPf' },
  { label: 'Employer ESIC', field: 'employerEsic' },
];

/** Labels of the payslip status timeline steps. */
export const PAYSLIP_TIMELINE_LABELS = {
  GENERATED: 'Generated',
  DRAFT: 'Generated (draft)',
  EDITED: 'Edited',
  APPROVED: 'Approved',
  PAID: 'Paid',
  CANCELLED: 'Cancelled',
} as const;
