import { IFinancialYearRange } from '@core/types/financial-year.interface';

const isValidDate = (value: unknown): value is Date =>
  value instanceof Date && !isNaN(value.getTime());

/**
 * Keeps a date-range filter ([start, end?]) inside the selected FY.
 * No range, or one wholly outside the FY (left over from another FY): the whole FY.
 * Otherwise the part of the range that falls in the FY.
 */
export const clampDateRangeToFinancialYear = (
  range: unknown,
  financialYear: IFinancialYearRange
): [Date, Date] => {
  const { startDate, endDate } = financialYear;
  const [rawStart, rawEnd] = Array.isArray(range) ? range : [];
  if (!isValidDate(rawStart)) {
    return [startDate, endDate];
  }

  const end = isValidDate(rawEnd) ? rawEnd : endDate;
  if (rawStart > endDate || end < startDate) {
    return [startDate, endDate];
  }

  return [
    rawStart < startDate ? startDate : rawStart,
    end > endDate ? endDate : end,
  ];
};

/** True when a date falls inside the FY. */
export const isDateInFinancialYear = (
  date: Date,
  financialYear: IFinancialYearRange
): boolean => date >= financialYear.startDate && date <= financialYear.endDate;

/** "2026-27" → "2627", the form payment sheets store. */
export const toCompactFinancialYear = (shortFinancialYear: string): string =>
  `${shortFinancialYear.slice(2, 4)}${shortFinancialYear.slice(5, 7)}`;
