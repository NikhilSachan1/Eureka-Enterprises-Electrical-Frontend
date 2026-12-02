import { ICONS } from '@shared/constants';
import { EPayslipLogAction } from '@features/payroll-management/types/payroll.enum';
import { IPayslipLogPresentation } from '@features/payroll-management/types/payroll.interface';
import {
  PAYSLIP_DEDUCTION_LINES_CONFIG,
  PAYSLIP_EARNING_LINES_CONFIG,
} from './table/get-payslips.config';

/** How each payslip activity is shown in the timeline drawer. */
export const PAYSLIP_LOG_PRESENTATION: Record<string, IPayslipLogPresentation> =
  {
    [EPayslipLogAction.GENERATED]: {
      title: 'Payslip generated',
      icon: ICONS.COMMON.PLUS,
      tone: 'primary',
    },
    [EPayslipLogAction.EDITED]: {
      title: 'Payslip edited',
      icon: ICONS.ACTIONS.EDIT,
      tone: 'updated',
    },
    [EPayslipLogAction.STATUS_CHANGED]: {
      title: 'Status changed',
      icon: ICONS.COMMON.FORWARD,
      tone: 'info',
    },
    [EPayslipLogAction.APPROVED]: {
      title: 'Approved',
      icon: ICONS.ACTIONS.CHECK,
      tone: 'success',
    },
    [EPayslipLogAction.PAID]: {
      title: 'Marked as paid',
      icon: ICONS.PAYMENT.RECORD,
      tone: 'paid',
    },
    [EPayslipLogAction.CANCELLED]: {
      title: 'Payslip cancelled',
      icon: ICONS.ACTIONS.BAN,
      tone: 'danger',
    },
  };

export const PAYSLIP_LOG_FALLBACK_PRESENTATION: IPayslipLogPresentation = {
  title: 'Activity',
  icon: ICONS.COMMON.HISTORY,
  tone: 'neutral',
};

/** Label of an edited salary field (basicProrated → Basic). */
export const PAYSLIP_FIELD_LABELS: Record<string, string> = Object.fromEntries(
  [...PAYSLIP_EARNING_LINES_CONFIG, ...PAYSLIP_DEDUCTION_LINES_CONFIG].map(
    line => [line.field, line.label]
  )
);

export const PAYSLIP_TIMELINE_DRAWER_TEXT = {
  HEADER: 'Activity Timeline',
  SUBTITLE: 'Who generated, edited, approved, paid or cancelled this payslip',
  EMPTY_TITLE: 'No activity yet',
  EMPTY_TEXT: 'Actions on this payslip will appear here once recorded.',
} as const;
