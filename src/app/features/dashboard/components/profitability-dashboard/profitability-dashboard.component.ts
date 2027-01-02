import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_CONFIG } from '@core/config';
import { CompanyPnlChartComponent } from '@features/site-management/company-profitability/components/company-pnl-chart/company-pnl-chart.component';
import { CompanyPnlMonthPickerComponent } from '@features/site-management/company-profitability/components/company-pnl-month-picker/company-pnl-month-picker.component';
import { COMPANY_PROFITABILITY_ROUTE } from '@features/site-management/company-profitability/config/company-profitability.config';
import { CompanyPnlStore } from '@features/site-management/company-profitability/services/company-pnl.store';
import { ProfitabilityKpisComponent } from '@features/site-management/project-profitability/components/profitability-kpis/profitability-kpis.component';
import { FinancialYearSwitcherComponent } from '@shared/components/financial-year-switcher/financial-year-switcher.component';
import { SectionLoaderComponent } from '@shared/components/section-loader/section-loader.component';
import { ICONS } from '@shared/constants';
import { dashboardProjects } from '../../utility/profitability-dashboard.util';

/** Company profit at a glance, for a year or a month. The full page is a click away. */
@Component({
  selector: 'app-profitability-dashboard',
  imports: [
    CompanyPnlChartComponent,
    CompanyPnlMonthPickerComponent,
    CurrencyPipe,
    FinancialYearSwitcherComponent,
    ProfitabilityKpisComponent,
    RouterLink,
    SectionLoaderComponent,
  ],
  providers: [CompanyPnlStore],
  templateUrl: './profitability-dashboard.component.html',
  styleUrl: './profitability-dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfitabilityDashboardComponent {
  protected readonly store = inject(CompanyPnlStore);

  protected readonly ICONS = ICONS;
  protected readonly currency = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected readonly locale = APP_CONFIG.NUMBER_FORMATS.LOCALE;
  protected readonly pageLink = COMPANY_PROFITABILITY_ROUTE;
  protected readonly projects = computed(() => {
    const view = this.store.view();
    return view ? dashboardProjects(view.tables.project) : [];
  });
}
