import { APP_CONFIG } from '@core/config';
import { ICONS } from '@shared/constants';
import {
  IActivityTimelineEvent,
  IActivityTimelineEventDetail,
} from '@shared/types';
import { getMappedValueFromArrayOfObjects } from '@shared/utility';
import {
  PAYSLIP_FIELD_LABELS,
  PAYSLIP_LOG_FALLBACK_PRESENTATION,
  PAYSLIP_LOG_PRESENTATION,
} from '@features/payroll-management/config/payslip-timeline.config';
import { IPayslipTimelineLogDto } from '@features/payroll-management/types/payroll.dto';
import { EPayslipLogAction } from '@features/payroll-management/types/payroll.enum';

type TStatusOptions = { label: string; value: string }[];

const formatAmount = (amount: number): string =>
  new Intl.NumberFormat(APP_CONFIG.NUMBER_FORMATS.LOCALE, {
    style: 'currency',
    currency: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

const performedBy = (log: IPayslipTimelineLogDto): string => {
  const user = log.createdByUser;
  const name = user ? `${user.firstName} ${user.lastName ?? ''}`.trim() : '';
  return name.length ? name : '—';
};

function buildDetails(
  log: IPayslipTimelineLogDto,
  statusLabel: (status: string) => string
): IActivityTimelineEventDetail[] {
  const details: IActivityTimelineEventDetail[] = [];
  const isEdit = log.action === EPayslipLogAction.EDITED;

  if (!isEdit && log.fromStatus && log.toStatus) {
    details.push({
      icon: ICONS.COMMON.ARROW_RIGHT,
      label: 'Status',
      value: `${statusLabel(log.fromStatus)} → ${statusLabel(log.toStatus)}`,
    });
  } else if (!isEdit && log.toStatus) {
    details.push({
      icon: ICONS.COMMON.ARROW_RIGHT,
      label: 'Status',
      value: statusLabel(log.toStatus),
    });
  }

  for (const [field, change] of Object.entries(log.changes ?? {})) {
    details.push({
      icon: ICONS.EXPENSE.MONEY,
      label: PAYSLIP_FIELD_LABELS[field] ?? field,
      value: `${formatAmount(change.from)} → ${formatAmount(change.to)}`,
      variant: 'emphasis',
    });
  }

  const remarks = log.remarks?.trim();
  if (remarks) {
    details.push({
      icon: ICONS.COMMON.MEGAPHONE,
      label: log.action === EPayslipLogAction.CANCELLED ? 'Reason' : 'Remarks',
      value: remarks,
      variant: 'note',
    });
  }

  return details;
}

/** Payslip activity logs as timeline cards, newest first. */
export function buildPayslipTimelineEvents(
  logs: IPayslipTimelineLogDto[],
  statusOptions: TStatusOptions
): IActivityTimelineEvent[] {
  const statusLabel = (status: string): string =>
    String(getMappedValueFromArrayOfObjects(statusOptions, status));

  return [...logs]
    .sort(
      (left, right) =>
        new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
    )
    .map(log => {
      const presentation =
        PAYSLIP_LOG_PRESENTATION[log.action] ??
        PAYSLIP_LOG_FALLBACK_PRESENTATION;
      return {
        id: log.id,
        occurredAt: log.createdAt,
        title: presentation.title,
        icon: presentation.icon,
        tone: presentation.tone,
        performedBy: performedBy(log),
        details: buildDetails(log, statusLabel),
      };
    });
}
