import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { APP_CONFIG } from '@core/config';
import { ProfitabilityKpisComponent } from '@features/site-management/project-profitability/components/profitability-kpis/profitability-kpis.component';
import { compactInr } from '@features/site-management/project-profitability/utility/profitability-chart.util';
import { ChartsComponent } from '@shared/components/charts/charts.component';
import { ICompanyPnlOverview } from '../../types/company-profitability.interface';
import { CompanyPnlChartComponent } from '../company-pnl-chart/company-pnl-chart.component';

/** Cards, chart and cost ring of the company. */
@Component({
  selector: 'app-company-pnl-overview',
  imports: [
    ChartsComponent,
    CompanyPnlChartComponent,
    CurrencyPipe,
    ProfitabilityKpisComponent,
  ],
  templateUrl: './company-pnl-overview.component.html',
  styleUrl: './company-pnl-overview.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompanyPnlOverviewComponent {
  readonly overview = input.required<ICompanyPnlOverview>();

  protected readonly currency = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected readonly locale = APP_CONFIG.NUMBER_FORMATS.LOCALE;
  protected readonly costTotalText = computed(() =>
    compactInr(this.overview().costTotal)
  );
}
