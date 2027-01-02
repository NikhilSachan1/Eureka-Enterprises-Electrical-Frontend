import { IFinancialYearRange } from '@core/types/financial-year.interface';
import { ICompanyPnlRowDto } from '../types/company-profitability.dto';
import { ICompanyPnlMonth } from '../types/company-profitability.interface';

/** YYYY-MM of a local date. */
export function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * Months to show, with none left out: the year up to this month, or up to its last entry.
 */
export function monthsToShow(
  rows: ICompanyPnlRowDto[],
  range: IFinancialYearRange
): string[] {
  const used = rows.map(monthOf).sort();
  const today = monthKey(new Date());
  const first = monthKey(range.startDate);
  const lastUsed = used.at(-1) ?? first;
  const yearEnd = monthKey(range.endDate);
  const upToNow = today < yearEnd ? today : yearEnd;
  const last = lastUsed > upToNow ? lastUsed : upToNow;

  const months: string[] = [];
  let [year, month] = first.split('-').map(Number);
  for (let key = first; key <= last; ) {
    months.push(key);
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
    key = `${year}-${String(month).padStart(2, '0')}`;
  }
  return months;
}

/** The dropdown: the whole year, then its months. */
export function monthOptions(
  rows: ICompanyPnlRowDto[],
  range: IFinancialYearRange
): ICompanyPnlMonth[] {
  return [
    { key: '', label: 'Full year' },
    ...monthsToShow(rows, range).map(key => ({ key, label: monthLabel(key) })),
  ];
}

/** Every day of the month; of this month up to today, or up to its last entry. */
export function daysToShow(rows: ICompanyPnlRowDto[], month: string): string[] {
  const [year, monthNumber] = month.split('-').map(Number);
  const dayCount = new Date(year, monthNumber, 0).getDate();
  const now = new Date();
  const lastUsed = rows.reduce(
    (last, row) => Math.max(last, Number(row.date.slice(8))),
    1
  );
  const count =
    month === monthKey(now) ? Math.max(now.getDate(), lastUsed) : dayCount;
  return Array.from(
    { length: count },
    (_, index) => `${month}-${String(index + 1).padStart(2, '0')}`
  );
}

/** YYYY-MM of a row. */
export function monthOf(row: ICompanyPnlRowDto): string {
  return row.date.slice(0, 7);
}

/** "5 Nov" */
export function dayLabel(date: string): string {
  return `${Number(date.slice(8))} ${monthLabel(date.slice(0, 7)).split(' ')[0]}`;
}

/** "Nov 2026" */
export function monthLabel(key: string): string {
  const [year, month] = key.split('-').map(Number);
  return MONTH_FORMAT.format(new Date(year, month - 1, 1));
}

const MONTH_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
});
