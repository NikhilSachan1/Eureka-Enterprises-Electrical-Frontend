import {
  ECalendarView,
  EDatePeriodPreset,
  IDatePeriodPresetOption,
  IDatePeriodViewOption,
} from '@shared/types';

/** Tabs at the top of a period-picker calendar: what one click selects. */
export const DATE_PERIOD_VIEW_OPTIONS: readonly IDatePeriodViewOption[] = [
  {
    value: ECalendarView.Date,
    label: 'Dates',
    hint: 'Pick a start date and an end date',
  },
  {
    value: ECalendarView.Month,
    label: 'Month',
    hint: 'Click a month to select the whole month',
  },
  {
    value: ECalendarView.Year,
    label: 'Year',
    hint: 'Click a year to select January to December',
  },
];

/** One-click ranges under the tabs. */
export const DATE_PERIOD_PRESET_OPTIONS: readonly IDatePeriodPresetOption[] = [
  { value: EDatePeriodPreset.Last7Days, label: 'Last 7 days' },
  { value: EDatePeriodPreset.ThisMonth, label: 'This month' },
  { value: EDatePeriodPreset.LastMonth, label: 'Last month' },
  { value: EDatePeriodPreset.ThisYear, label: 'This year' },
];
