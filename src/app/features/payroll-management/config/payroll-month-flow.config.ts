import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import {
  IPayrollFlowActionConfig,
  TPayrollFlowActionKey,
} from '@features/payroll-management/types/payroll.interface';

/** Anyone with one of these sees the month workflow (and may call the month summary). */
export const PAYROLL_FLOW_PERMISSIONS: string[] = [
  APP_PERMISSION.PAYROLL.GENERATE,
  APP_PERMISSION.PAYROLL.EDIT,
  APP_PERMISSION.PAYROLL.APPROVE,
  APP_PERMISSION.PAYROLL.PAID,
];

/** Steps of the month timeline, in order. */
export const PAYROLL_FLOW_ACTIONS: Record<
  TPayrollFlowActionKey,
  IPayrollFlowActionConfig
> = {
  generate: {
    key: 'generate',
    label: 'Generate',
    icon: 'pi pi-bolt',
    tone: 'primary',
    permission: [APP_PERMISSION.PAYROLL.GENERATE],
    ready: {
      title: 'Generate {count} {payslips}',
      hint: 'Employees without a payslip',
    },
    done: { title: 'All generated', hint: '{total} {payslips} for {month}' },
    waiting: {
      title: 'Generate payslips',
      hint: 'No employee is eligible this month',
    },
    locked: {
      title: 'Generate payslips',
      hint: 'Opens once the month is over',
    },
  },
  bulkEdit: {
    key: 'bulkEdit',
    label: 'Review',
    icon: 'pi pi-table',
    tone: 'warning',
    permission: [APP_PERMISSION.PAYROLL.EDIT],
    ready: {
      title: 'Review {count} {drafts}',
      hint: 'Check and fix amounts in bulk edit',
    },
    done: { title: 'Nothing to review', hint: 'No draft payslips left' },
    waiting: { title: 'Review drafts', hint: 'Generate payslips first' },
  },
  approve: {
    key: 'approve',
    label: 'Approve',
    icon: 'pi pi-check-circle',
    tone: 'info',
    permission: [APP_PERMISSION.PAYROLL.APPROVE],
    ready: {
      title: 'Approve {count} {payslips}',
      hint: 'Drafts move to approved',
    },
    done: { title: 'All approved', hint: 'No draft payslips left' },
    waiting: { title: 'Approve payslips', hint: 'Generate payslips first' },
  },
  pay: {
    key: 'pay',
    label: 'Pay',
    icon: 'pi pi-indian-rupee',
    tone: 'success',
    permission: [APP_PERMISSION.PAYROLL.PAID],
    ready: {
      title: 'Mark {count} as paid',
      hint: 'Payslip emailed to each employee',
    },
    done: { title: 'All paid', hint: '{amount} paid' },
    waiting: { title: 'Mark as paid', hint: 'Approve payslips first' },
  },
};

/** Timeline order. */
export const PAYROLL_FLOW_ACTION_ORDER: TPayrollFlowActionKey[] = [
  'generate',
  'bulkEdit',
  'approve',
  'pay',
];

/** Steps that can be "the one thing to do now" (review is optional). */
export const PAYROLL_FLOW_NEXT_CANDIDATES: TPayrollFlowActionKey[] = [
  'generate',
  'approve',
  'pay',
];

/** Payslips fetched to approve / pay a whole month at once. */
export const PAYROLL_FLOW_PAGE_SIZE = 1000;
