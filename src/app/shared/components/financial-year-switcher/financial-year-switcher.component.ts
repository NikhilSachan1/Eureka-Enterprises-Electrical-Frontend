import {
  ChangeDetectionStrategy,
  Component,
  computed,
  HostListener,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import {
  ALL_FINANCIAL_YEARS,
  ALL_FINANCIAL_YEARS_LABEL,
} from '@core/constants/financial-year.constants';
import { FinancialYearService } from '@core/services/financial-year.service';
import { FINANCIAL_YEAR_DATA } from '@shared/config/static-data.config';
import { ICONS } from '@shared/constants';
import { Popover, PopoverModule } from 'primeng/popover';

/** Page-header control that picks the FY every list and report in the app shows. */
@Component({
  selector: 'app-financial-year-switcher',
  imports: [PopoverModule],
  templateUrl: './financial-year-switcher.component.html',
  styleUrl: './financial-year-switcher.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FinancialYearSwitcherComponent {
  /** False on a page that needs one year: no "All", and the current FY shows if "All" is picked. */
  readonly allowAll = input(true);

  protected readonly financialYearService = inject(FinancialYearService);
  protected readonly ICONS = ICONS;
  protected readonly financialYears = FINANCIAL_YEAR_DATA;
  protected readonly ALL_FINANCIAL_YEARS = ALL_FINANCIAL_YEARS;
  protected readonly allLabel = ALL_FINANCIAL_YEARS_LABEL;
  protected readonly menuOpen = signal(false);
  protected readonly isAll = computed(
    () =>
      this.allowAll() && this.financialYearService.isAllFinancialYearsSelected()
  );
  /** The FY on show, as "2026-27". */
  protected readonly year = computed(() =>
    this.financialYearService.isAllFinancialYearsSelected()
      ? this.financialYearService.getCurrentShortFinancialYear()
      : this.financialYearService.selectedFinancialYear()
  );
  protected readonly isPast = computed(
    () =>
      !this.isAll() &&
      this.year() !== this.financialYearService.getCurrentShortFinancialYear()
  );

  private readonly popover = viewChild<Popover>('fyPopover');

  protected toggle(event: Event): void {
    // The click must reach the page: it closes any other open menu.
    this.popover()?.toggle(event);
  }

  protected select(value: string): void {
    this.financialYearService.selectFinancialYear(value);
    this.popover()?.hide();
  }

  @HostListener('window:blur')
  onWindowBlur(): void {
    this.popover()?.hide();
  }
}
