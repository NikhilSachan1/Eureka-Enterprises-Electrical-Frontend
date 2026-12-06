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
};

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
