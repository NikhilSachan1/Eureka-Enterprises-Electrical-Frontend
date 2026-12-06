import { formatMonthYear, parseAmount } from '@shared/utility';
import { MY_PAYSLIP_VISIBLE_STATUSES } from '@features/payroll-management/config/my-payslip.config';
import { IPayslipGetBaseResponseDto } from '@features/payroll-management/types/payroll.dto';
import { EPayslipStatus } from '@features/payroll-management/types/payroll.enum';
import {
  IMyPayslipCard,
  IMyPayslipYearSummary,
} from '@features/payroll-management/types/payroll.interface';
import { buildPayslipSalaryView } from './payslip-list-view.util';

/** Approved and paid payslips as month cards, newest month first. */
export function buildMyPayslipCards(
  records: IPayslipGetBaseResponseDto[]
): IMyPayslipCard[] {
  return records
    .filter(record =>
      MY_PAYSLIP_VISIBLE_STATUSES.includes(record.status as EPayslipStatus)
    )
    .sort((a, b) => b.year - a.year || b.month - a.month)
    .map(record => ({
      id: record.id,
      month: record.month,
      year: record.year,
      period: formatMonthYear(record.month, record.year),
      status: record.status as EPayslipStatus,
      payDays: parseAmount(record.payDays),
      totalDays: record.totalDays ?? 0,
      lopDays: parseAmount(record.lopDays),
      paidOn: record.paidOn ?? null,
      salary: buildPayslipSalaryView(record),
    }));
}

/** Years that have a payslip, newest first. */
export function getMyPayslipYears(cards: IMyPayslipCard[]): number[] {
  return [...new Set(cards.map(card => card.year))].sort((a, b) => b - a);
}

/** Gross, deductions and net of the given year's payslips. */
export function buildMyPayslipYearSummary(
  cards: IMyPayslipCard[],
  year: number
): IMyPayslipYearSummary {
  return cards.reduce<IMyPayslipYearSummary>(
    (summary, card) => ({
      ...summary,
      count: summary.count + 1,
      gross: summary.gross + card.salary.gross,
      deductions: summary.deductions + card.salary.deductions,
      net: summary.net + card.salary.net,
      paidNet:
        summary.paidNet +
        (card.status === EPayslipStatus.PAID ? card.salary.net : 0),
    }),
    { year, count: 0, gross: 0, deductions: 0, net: 0, paidNet: 0 }
  );
}
