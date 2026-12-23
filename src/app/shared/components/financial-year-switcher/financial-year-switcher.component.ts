import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  inject,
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
  protected readonly financialYearService = inject(FinancialYearService);
  protected readonly ICONS = ICONS;
  protected readonly financialYears = FINANCIAL_YEAR_DATA;
  protected readonly ALL_FINANCIAL_YEARS = ALL_FINANCIAL_YEARS;
  protected readonly allLabel = ALL_FINANCIAL_YEARS_LABEL;
  protected readonly menuOpen = signal(false);

  private readonly popover = viewChild<Popover>('fyPopover');

  protected toggle(event: Event): void {
    event.stopPropagation();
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
