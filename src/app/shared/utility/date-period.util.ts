import { ECalendarView, EDatePeriodPreset } from '@shared/types';

/** The whole month or year that holds `date`; a single day for the date view. */
export const getDatePeriodRange = (
  view: ECalendarView,
  date: Date
): [Date, Date] => {
  const year = date.getFullYear();
  const month = date.getMonth();
  if (view === ECalendarView.Year) {
    return [new Date(year, 0, 1), new Date(year, 11, 31)];
  }
  if (view === ECalendarView.Month) {
    return [new Date(year, month, 1), new Date(year, month + 1, 0)];
  }
  const day = new Date(year, month, date.getDate());
  return [day, new Date(day.getTime())];
};

/** The range a preset button stands for, counted from `today`. */
export const getDatePeriodPresetRange = (
  preset: EDatePeriodPreset,
  today: Date = new Date()
): [Date, Date] => {
  const year = today.getFullYear();
  const month = today.getMonth();
  const day = today.getDate();
  switch (preset) {
    case EDatePeriodPreset.Last7Days:
      return [new Date(year, month, day - 6), new Date(year, month, day)];
    case EDatePeriodPreset.LastMonth:
      return [new Date(year, month - 1, 1), new Date(year, month, 0)];
    case EDatePeriodPreset.ThisYear:
      return getDatePeriodRange(ECalendarView.Year, today);
    case EDatePeriodPreset.ThisMonth:
    default:
      return getDatePeriodRange(ECalendarView.Month, today);
  }
};

const toDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

/**
 * Keeps a range inside the calendar's min/max dates (e.g. "This month" stops at today
 * when future dates are blocked). Null when no day of the range can be picked.
 */
export const clampDateRange = (
  [start, end]: [Date, Date],
  minDate?: Date | null,
  maxDate?: Date | null
): [Date, Date] | null => {
  const min = minDate ? toDay(minDate) : null;
  const max = maxDate ? toDay(maxDate) : null;
  const from = min && start < min ? min : start;
  const to = max && end > max ? max : end;
  return from > to ? null : [from, to];
};
