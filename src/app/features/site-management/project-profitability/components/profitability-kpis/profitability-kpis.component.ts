import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { APP_CONFIG } from '@core/config';
import { IProfitabilityKpi } from '../../types/project-profitability.interface';
import { ProfitabilityMoneySplitComponent } from '../profitability-money-split/profitability-money-split.component';

/** The figures on top of a profitability page, of one project or of the company. */
@Component({
  selector: 'app-profitability-kpis',
  imports: [CurrencyPipe, ProfitabilityMoneySplitComponent],
  templateUrl: './profitability-kpis.component.html',
  styleUrl: './profitability-kpis.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfitabilityKpisComponent {
  readonly kpis = input.required<IProfitabilityKpi[]>();

  protected readonly currency = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected readonly locale = APP_CONFIG.NUMBER_FORMATS.LOCALE;
}
