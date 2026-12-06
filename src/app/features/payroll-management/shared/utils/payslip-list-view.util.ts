import { formatDate } from '@angular/common';
import { APP_CONFIG } from '@core/config';
import { parseAmount } from '@shared/utility';
import {
  PAYSLIP_ATTENDANCE_ITEMS_CONFIG,
  PAYSLIP_DEDUCTION_LINES_CONFIG,
  PAYSLIP_EARNING_LINES_CONFIG,
  PAYSLIP_EMPLOYER_LINES_CONFIG,
  PAYSLIP_TIMELINE_LABELS,
} from '@features/payroll-management/config/table/get-payslips.config';
import { IPayslipGetBaseResponseDto } from '@features/payroll-management/types/payroll.dto';
import { EPayslipStatus } from '@features/payroll-management/types/payroll.enum';
import {
  IPayslipAttendanceItem,
  IPayslipAttendanceView,
  IPayslipSalaryLine,
  IPayslipSalaryLineConfig,
  IPayslipSalaryView,
  IPayslipTimelineStep,
} from '@features/payroll-management/types/payroll.interface';

/** Amounts under half a paisa count as zero (rounding leftovers). */
const MIN_LINE_AMOUNT = 0.005;

const toPercent = (part: number, whole: number): number =>
  whole > 0 ? Math.min(100, Math.max(0, (part / whole) * 100)) : 0;

/** Paid days, month bar slices and legend for the payslip list attendance cell. */
export function buildPayslipAttendanceView(
  record: IPayslipGetBaseResponseDto
): IPayslipAttendanceView {
  const totalDays = record.totalDays ?? 0;
  const items = PAYSLIP_ATTENDANCE_ITEMS_CONFIG.map(config => {
    const value = Number(record[config.field] ?? 0);
    const item: IPayslipAttendanceItem = {
      tone: config.tone,
      label: config.label,
      shortLabel: config.shortLabel,
      value,
      percent: toPercent(value, totalDays),
    };
    return { config, item };
  });

  return {
    totalDays,
    payDays: parseAmount(record.payDays),
    lopDays: parseAmount(record.lopDays),
    bar: items
      .filter(({ config, item }) => config.inBar && item.value > 0)
      .map(({ item }) => item),
    legend: items
      .filter(({ config, item }) => !config.hideWhenZero || item.value > 0)
      .map(({ item }) => item),
  };
}

/** Non-zero lines, plus an "Other" line for whatever the total has beyond them. */
function buildSalaryLines(
  record: IPayslipGetBaseResponseDto,
  configs: IPayslipSalaryLineConfig[],
  total?: number
): IPayslipSalaryLine[] {
  const lines = configs
    .map(config => ({
      label: config.label,
      amount: parseAmount(record[config.field]),
      calculated: record.manualOverrides?.[config.field]?.original ?? null,
    }))
    .filter(line => Math.abs(line.amount) >= MIN_LINE_AMOUNT);

  if (total !== undefined) {
    const listed = lines.reduce((sum, line) => sum + line.amount, 0);
    const other = Math.round((total - listed) * 100) / 100;
    if (Math.abs(other) >= MIN_LINE_AMOUNT) {
      lines.push({ label: 'Other', amount: other, calculated: null });
    }
  }
  return lines;
}

/** Earnings / deductions breakdown and net split for the payslip list salary cell. */
export function buildPayslipSalaryView(
  record: IPayslipGetBaseResponseDto
): IPayslipSalaryView {
  const gross = parseAmount(record.grossEarnings);
  const deductions = parseAmount(record.totalDeductions);
  const net = parseAmount(record.netPayable);
  const base = net + deductions;
  const employerLines = buildSalaryLines(record, PAYSLIP_EMPLOYER_LINES_CONFIG);
  return {
    editedCount: Object.keys(record.manualOverrides ?? {}).length,
    gross,
    deductions,
    net,
    lopAmount: parseAmount(record.lopAmount),
    netPercent: toPercent(net, base),
    deductionPercent: toPercent(deductions, base),
    earningLines: buildSalaryLines(record, PAYSLIP_EARNING_LINES_CONFIG, gross),
    deductionLines: buildSalaryLines(
      record,
      PAYSLIP_DEDUCTION_LINES_CONFIG,
      deductions
    ),
    employerLines,
    employerTotal: employerLines.reduce((sum, line) => sum + line.amount, 0),
  };
}

type TPayslipActor = IPayslipGetBaseResponseDto['approver'];

/** "From HDFC Current A/c ••1234 · on 05 Dec 2026" for a paid payslip. */
function paidNote(record: IPayslipGetBaseResponseDto): string | null {
  const account = record.paidFromAccount;
  const parts: string[] = [];
  if (account?.accountName) {
    const last4 = account.accountNumber?.slice(-4);
    parts.push(`From ${account.accountName}${last4 ? ` ••${last4}` : ''}`);
  }
  if (record.paidOn) {
    parts.push(
      `on ${formatDate(record.paidOn, APP_CONFIG.DATE_FORMATS.DEFAULT, APP_CONFIG.DATE_FORMATS.DISPLAY_LOCALE)}`
    );
  }
  return parts.length ? parts.join(' · ') : null;
}

const actorName = (actor: TPayslipActor): string | null =>
  actor ? `${actor.firstName} ${actor.lastName ?? ''}`.trim() || null : null;

/** Manual edit of the amounts (latest one; the label counts earlier ones). */
function editedStep(
  record: IPayslipGetBaseResponseDto
): IPayslipTimelineStep[] {
  const edit = record.lastEdit;
  if (!edit) {
    return [];
  }
  return [
    {
      key: 'edited',
      label:
        edit.edits > 1
          ? `${PAYSLIP_TIMELINE_LABELS.EDITED} (${edit.edits} times)`
          : PAYSLIP_TIMELINE_LABELS.EDITED,
      state: 'edited',
      at: edit.at,
      by: edit.by,
      note: edit.remarks?.trim() ? edit.remarks : null,
    },
  ];
}

/**
 * Generated → (Edited) → Approved → Paid, each with when and by whom. A cancelled payslip keeps
 * the steps it reached and ends with the cancel step (its reason is the payslip remarks).
 */
export function buildPayslipStatusTimeline(
  record: IPayslipGetBaseResponseDto
): IPayslipTimelineStep[] {
  const isCancelled = record.status === EPayslipStatus.CANCELLED;
  const steps: IPayslipTimelineStep[] = [
    {
      key: 'generated',
      label:
        record.status === EPayslipStatus.DRAFT
          ? PAYSLIP_TIMELINE_LABELS.DRAFT
          : PAYSLIP_TIMELINE_LABELS.GENERATED,
      state: 'done',
      at: record.generatedAt ?? record.createdAt,
      by: actorName(record.generator),
      note: null,
    },
    ...editedStep(record),
    {
      key: 'approved',
      label: PAYSLIP_TIMELINE_LABELS.APPROVED,
      state: record.approvedAt ? 'done' : 'pending',
      at: record.approvedAt ?? null,
      by: actorName(record.approver),
      note: null,
    },
    {
      key: 'paid',
      label: PAYSLIP_TIMELINE_LABELS.PAID,
      state: record.paidAt ? 'done' : 'pending',
      at: record.paidAt ?? null,
      by: actorName(record.payer),
      note: paidNote(record),
    },
  ];

  if (!isCancelled) {
    return steps;
  }
  return [
    ...steps.filter(step => step.state !== 'pending'),
    {
      key: 'cancelled',
      label: PAYSLIP_TIMELINE_LABELS.CANCELLED,
      state: 'cancelled',
      at: record.cancelledAt ?? record.updatedAt ?? null,
      by: actorName(record.canceller),
      note: record.remarks?.trim() ? record.remarks : null,
    },
  ];
}
