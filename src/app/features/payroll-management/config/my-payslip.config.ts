import { EPayslipStatus } from '@features/payroll-management/types/payroll.enum';
import { ICONS } from '@shared/constants';
import {
  EButtonSeverity,
  EButtonVariant,
  IButtonConfig,
  ITagConfig,
} from '@shared/types';

/**
 * Payslips an employee sees on My Payslips. Drafts can still change and cancelled ones were
 * replaced, so only approved and paid payslips are shown.
 */
export const MY_PAYSLIP_VISIBLE_STATUSES: readonly EPayslipStatus[] = [
  EPayslipStatus.APPROVED,
  EPayslipStatus.PAID,
];

/** One request loads every payslip of the user (12 a year, so 10 years). */
export const MY_PAYSLIP_PAGE_SIZE = 120;

/** Placeholder cards while the payslips load. */
export const MY_PAYSLIP_SKELETON_CARDS = [1, 2, 3, 4, 5, 6];

/** "payslip-2026-11.pdf" */
export const myPayslipFileName = (month: number, year: number): string =>
  `payslip-${year}-${String(month).padStart(2, '0')}.pdf`;

/** Label and tag colour of each status shown on a payslip card. */
export const MY_PAYSLIP_STATUS_TAGS: Partial<
  Record<EPayslipStatus, { label: string; config: ITagConfig }>
> = {
  [EPayslipStatus.APPROVED]: {
    label: 'Approved',
    config: { severity: 'info', rounded: true, icon: ICONS.COMMON.CHECK_TICK },
  },
  [EPayslipStatus.PAID]: {
    label: 'Paid',
    config: { severity: 'success', rounded: true, icon: ICONS.PAYROLL.PAID },
  },
};

export const MY_PAYSLIP_BUTTONS: Record<
  'VIEW' | 'DOWNLOAD' | 'RETRY',
  Partial<IButtonConfig>
> = {
  VIEW: {
    label: 'View',
    icon: ICONS.COMMON.VIEW,
    severity: EButtonSeverity.SECONDARY,
    variant: EButtonVariant.OUTLINED,
  },
  DOWNLOAD: {
    label: 'Download',
    icon: ICONS.COMMON.DOWNLOAD,
    severity: EButtonSeverity.PRIMARY,
  },
  RETRY: {
    label: 'Try again',
    icon: ICONS.COMMON.REFRESH,
    severity: EButtonSeverity.PRIMARY,
  },
};
