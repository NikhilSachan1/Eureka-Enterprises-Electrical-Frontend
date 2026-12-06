import { EDIT_PAYSLIP_FIELDS } from '@features/payroll-management/config/form/edit-payslip.config';
import {
  PAYSLIP_TIMELINE_CHANGE_LABELS,
  PAYSLIP_TIMELINE_EVENTS,
  PAYSLIP_TIMELINE_REASON_ACTIONS,
  PAYSLIP_TIMELINE_STEP_ACTIONS,
  PAYSLIP_TIMELINE_UNKNOWN_EVENT,
} from '@features/payroll-management/config/payslip-timeline.config';
import { IPayrollTimelineLogDto } from '@features/payroll-management/types/payroll.dto';
import { IPayslipTimelineStep } from '@features/payroll-management/types/payroll.interface';
import { ICONS } from '@shared/constants';
import {
  IActivityTimelineEvent,
  IActivityTimelineEventDetail,
} from '@shared/types';

/** Label of an edited amount field (basicProrated → Basic). */
function fieldLabel(key: string): string {
  return (
    PAYSLIP_TIMELINE_CHANGE_LABELS[key] ??
    EDIT_PAYSLIP_FIELDS.find(field => field.key === key)?.label ??
    key
  );
}

/** An amount is formatted as money; text (bank, date) is shown as it is. */
function changeValue(
  value: number | string | null,
  formatAmount: (value: number) => string
): string {
  if (value === null || value === '') {
    return '—';
  }
  return typeof value === 'number' ? formatAmount(value) : value;
}

function actorName(log: IPayrollTimelineLogDto): string {
  const user = log.createdByUser;
  const name = `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim();
  return name || 'System';
}

/**
 * Activity timeline cards of a payslip, newest first: what happened, who did it, when, the
 * status move, every amount changed (before → after) and the reason.
 */
export function buildPayslipTimelineEvents(
  logs: IPayrollTimelineLogDto[],
  statusLabel: (status: string) => string,
  formatAmount: (value: number) => string
): IActivityTimelineEvent[] {
  return [...logs]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .map(log => {
      const config =
        PAYSLIP_TIMELINE_EVENTS[log.action] ?? PAYSLIP_TIMELINE_UNKNOWN_EVENT;
      const details: IActivityTimelineEventDetail[] = [];

      if (log.fromStatus && log.toStatus && log.fromStatus !== log.toStatus) {
        details.push({
          icon: ICONS.COMMON.ARROW_RIGHT,
          label: 'Status',
          value: `${statusLabel(log.fromStatus)} → ${statusLabel(log.toStatus)}`,
        });
      } else if (log.toStatus) {
        details.push({
          icon: ICONS.COMMON.ARROW_RIGHT,
          label: 'Status',
          value: statusLabel(log.toStatus),
        });
      }

      Object.entries(log.changes ?? {}).forEach(([key, change]) => {
        details.push({
          icon: ICONS.ACTIONS.PENCIL,
          label: fieldLabel(key),
          value: `${changeValue(change.from, formatAmount)} → ${changeValue(change.to, formatAmount)}`,
          variant: 'emphasis',
        });
      });

      const remarks = log.remarks?.trim();
      if (remarks) {
        details.push({
          icon: ICONS.COMMON.MEGAPHONE,
          label: PAYSLIP_TIMELINE_REASON_ACTIONS.includes(log.action)
            ? 'Reason'
            : 'Remarks',
          value: remarks,
          variant: 'note',
        });
      }

      return {
        id: log.id,
        occurredAt: log.createdAt,
        title: config.title,
        performedBy: actorName(log),
        details,
        icon: config.icon,
        tone: config.tone,
      };
    });
}

/** Cards from the list row's status steps, for payslips older than the activity log. */
export function buildPayslipTimelineFallback(
  steps: IPayslipTimelineStep[]
): IActivityTimelineEvent[] {
  return steps
    .filter(step => step.state !== 'pending' && !!step.at)
    .sort(
      (a, b) => new Date(b.at ?? 0).getTime() - new Date(a.at ?? 0).getTime()
    )
    .map(step => {
      const config =
        PAYSLIP_TIMELINE_EVENTS[
          PAYSLIP_TIMELINE_STEP_ACTIONS[step.key] ?? ''
        ] ?? PAYSLIP_TIMELINE_UNKNOWN_EVENT;
      const details: IActivityTimelineEventDetail[] = step.note
        ? [
            {
              icon: ICONS.COMMON.MEGAPHONE,
              label: step.key === 'paid' ? 'Payment' : 'Reason',
              value: step.note,
              variant: 'note',
            },
          ]
        : [];
      return {
        id: step.key,
        occurredAt: step.at ?? '',
        title: config.title,
        performedBy: step.by ?? 'System',
        details,
        icon: config.icon,
        tone: config.tone,
      };
    });
}
