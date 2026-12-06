import { IPayslipTimelineEventConfig } from '@features/payroll-management/types/payroll.interface';
import { ICONS } from '@shared/constants';

/** How each payslip log action is shown in the activity timeline. */
export const PAYSLIP_TIMELINE_EVENTS: Record<
  string,
  IPayslipTimelineEventConfig
> = {
  GENERATED: {
    title: 'Payslip generated',
    icon: ICONS.COMMON.BOLT,
    tone: 'primary',
  },
  REGENERATED: {
    title: 'Generated again',
    icon: ICONS.COMMON.REFRESH,
    tone: 'info',
  },
  EDITED: {
    title: 'Amounts edited',
    icon: ICONS.ACTIONS.PENCIL,
    tone: 'updated',
  },
  STATUS_CHANGED: {
    title: 'Status changed',
    icon: ICONS.COMMON.ARROW_RIGHT,
    tone: 'neutral',
  },
  APPROVED: {
    title: 'Approved',
    icon: ICONS.ACTIONS.CHECK_CIRCLE,
    tone: 'success',
  },
  PAID: { title: 'Marked as paid', icon: ICONS.PAYROLL.WALLET, tone: 'paid' },
  CANCELLED: { title: 'Cancelled', icon: ICONS.ACTIONS.BAN, tone: 'danger' },
  PAYMENT_EDITED: {
    title: 'Payment details changed',
    icon: ICONS.BANK.ACCOUNT,
    tone: 'updated',
  },
};

/** Labels of the non-amount fields a log can change (payment corrections). */
export const PAYSLIP_TIMELINE_CHANGE_LABELS: Record<string, string> = {
  paidFrom: 'Paid from',
  paidOn: 'Paid on',
};

/** Log actions whose remarks are the reason for the change. */
export const PAYSLIP_TIMELINE_REASON_ACTIONS = ['CANCELLED', 'PAYMENT_EDITED'];

/** Fallback for an action this screen does not know yet. */
export const PAYSLIP_TIMELINE_UNKNOWN_EVENT: IPayslipTimelineEventConfig = {
  title: 'Activity',
  icon: ICONS.COMMON.HISTORY,
  tone: 'neutral',
};

/** Row-timeline step key → log action, for payslips with no logged activity. */
export const PAYSLIP_TIMELINE_STEP_ACTIONS: Record<string, string> = {
  generated: 'GENERATED',
  edited: 'EDITED',
  approved: 'APPROVED',
  paid: 'PAID',
  cancelled: 'CANCELLED',
};
