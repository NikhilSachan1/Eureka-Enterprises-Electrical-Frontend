import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';
import { ChartsComponent } from '@shared/components/charts/charts.component';
import { COMPANY_PNL_CHART_OPTIONS } from '../../constants/company-profitability.constants';
import {
  ICompanyPnlOverview,
  TCompanyPnlChart,
} from '../../types/company-profitability.interface';

/** One chart with a switch: profit, bills against costs, or money in against out. */
@Component({
  selector: 'app-company-pnl-chart',
  imports: [ChartsComponent],
  templateUrl: './company-pnl-chart.component.html',
  styleUrl: './company-pnl-chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompanyPnlChartComponent {
  readonly charts = input.required<ICompanyPnlOverview['charts']>();

  protected readonly options = COMPANY_PNL_CHART_OPTIONS;
  protected readonly picked = signal<TCompanyPnlChart>('profit');
  protected readonly chart = computed(() => this.charts()[this.picked()]);
}
