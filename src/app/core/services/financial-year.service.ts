import { computed, Injectable, signal } from '@angular/core';
import {
  ALL_FINANCIAL_YEARS,
  FIRST_FINANCIAL_YEAR_START,
  SELECTED_FINANCIAL_YEAR_STORAGE_KEY,
  SHORT_FINANCIAL_YEAR_PATTERN,
} from '@core/constants/financial-year.constants';
import { IFinancialYearRange } from '@core/types/financial-year.interface';

@Injectable({
  providedIn: 'root',
})
export class FinancialYearService {
  /** The current FY as "2026-2027". Rules for new records use this, not the selection. */
  public financialYear!: string;
  private readonly financialYearStartMonth: number = 3; // April (0-indexed would be 3)
  private readonly financialYearEndMonth: number = 2; // March (0-indexed would be 2)

  /**
   * The FY picked in the page-header switcher, as "2026-27", or ALL_FINANCIAL_YEARS for "All".
   * Kept across reloads. Lists and reports read this; it defaults to the current FY.
   */
  readonly selectedFinancialYear = signal<string>(
    this.readStoredFinancialYear()
  );

  /** "All" picked: lists show every record, whatever its date. */
  readonly isAllFinancialYearsSelected = computed(
    () => this.selectedFinancialYear() === ALL_FINANCIAL_YEARS
  );

  /** The selected FY as the API expects it: "2026-2027"; undefined for "All". */
  readonly selectedApiFinancialYear = computed<string | undefined>(() =>
    this.isAllFinancialYearsSelected()
      ? undefined
      : this.toApiFinancialYear(this.selectedFinancialYear())
  );

  /** 1 Apr – 31 Mar of the selected FY; null for "All" (no date limit). */
  readonly selectedFinancialYearRange = computed<IFinancialYearRange | null>(
    () =>
      this.isAllFinancialYearsSelected()
        ? null
        : this.getRange(this.startYearOf(this.selectedFinancialYear()))
  );

  /** 1 Apr – 31 Mar of the current FY, for pages that need one FY even when "All" is picked. */
  readonly currentFinancialYearRange = computed<IFinancialYearRange>(() =>
    this.getRange(this.startYearOf(this.getCurrentShortFinancialYear()))
  );

  readonly isCurrentFinancialYearSelected = computed(
    () => this.selectedFinancialYear() === this.getCurrentShortFinancialYear()
  );

  constructor() {
    this.financialYear = this.getFinancialYearFromStartMonth();
  }

  getFinancialYear(): string {
    const financialYear = this.getFinancialYearFromStartMonth();
    return financialYear;
  }

  setFinancialYear(financialYear: string): void {
    this.financialYear = financialYear;
  }

  /**
   * Switch the whole app to another FY ("2025-26") or to ALL_FINANCIAL_YEARS.
   * Future FYs and ones before FY 2024-25 are ignored.
   */
  selectFinancialYear(value: string): void {
    if (!this.isSelectable(value) || value === this.selectedFinancialYear()) {
      return;
    }
    this.selectedFinancialYear.set(value);
    try {
      localStorage.setItem(SELECTED_FINANCIAL_YEAR_STORAGE_KEY, value);
    } catch {
      // Storage blocked (private mode): the choice still holds for this tab.
    }
  }

  getFinancialYearFromStartMonth(
    startMonth = this.financialYearStartMonth
  ): string {
    const startMonth1Indexed = startMonth + 1;
    if (startMonth1Indexed < 1 || startMonth1Indexed > 12) {
      throw new Error('Start month must be between 1 and 12');
    }

    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;
    if (currentMonth < startMonth1Indexed) {
      return `${currentYear - 1}-${currentYear}`;
    }
    if (startMonth1Indexed === 1) {
      return `${currentYear}-${currentYear}`;
    }
    return `${currentYear}-${currentYear + 1}`;
  }

  getFinancialYearStartDate(): Date {
    const [startYear] = this.financialYear.split('-').map(Number);
    return new Date(startYear, this.financialYearStartMonth, 1);
  }

  getFinancialYearEndDate(): Date {
    const [, endYear] = this.financialYear.split('-').map(Number);
    return new Date(endYear, this.financialYearEndMonth, 31);
  }

  /** "2026-27" → "2026-2027". */
  toApiFinancialYear(shortFinancialYear: string): string {
    const startYear = this.startYearOf(shortFinancialYear);
    return `${startYear}-${startYear + 1}`;
  }

  private getRange(startYear: number): IFinancialYearRange {
    return {
      startDate: new Date(startYear, this.financialYearStartMonth, 1),
      endDate: new Date(
        startYear + 1,
        this.financialYearEndMonth,
        31,
        23,
        59,
        59,
        999
      ),
    };
  }

  /** The current FY as "2026-27". */
  getCurrentShortFinancialYear(): string {
    const [startYear] = this.getFinancialYearFromStartMonth()
      .split('-')
      .map(Number);
    return `${startYear}-${String((startYear + 1) % 100).padStart(2, '0')}`;
  }

  private startYearOf(shortFinancialYear: string): number {
    return Number(shortFinancialYear.slice(0, 4));
  }

  private isSelectable(value: string): boolean {
    if (value === ALL_FINANCIAL_YEARS) {
      return true;
    }
    const match = SHORT_FINANCIAL_YEAR_PATTERN.exec(value);
    if (!match) {
      return false;
    }
    const startYear = Number(match[1]);
    const endSuffix = Number(match[2]);
    return (
      (startYear + 1) % 100 === endSuffix &&
      startYear >= FIRST_FINANCIAL_YEAR_START &&
      startYear <= this.startYearOf(this.getCurrentShortFinancialYear())
    );
  }

  private readStoredFinancialYear(): string {
    try {
      const stored = localStorage.getItem(SELECTED_FINANCIAL_YEAR_STORAGE_KEY);
      if (stored && this.isSelectable(stored)) {
        return stored;
      }
    } catch {
      // Storage blocked: fall back to the current FY.
    }
    return this.getCurrentShortFinancialYear();
  }
}
