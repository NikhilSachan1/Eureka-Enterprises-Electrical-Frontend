import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { APP_CONFIG } from '@core/config';
import { Popover } from 'primeng/popover';
import { IProfitabilityMoneySplit } from '../../types/project-profitability.interface';

/** Button that opens whose money a figure is made of. */
@Component({
  selector: 'app-profitability-money-split',
  imports: [CurrencyPipe, Popover],
  templateUrl: './profitability-money-split.component.html',
  styleUrl: './profitability-money-split.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfitabilityMoneySplitComponent {
  readonly split = input.required<IProfitabilityMoneySplit>();
  readonly totalLabel = input.required<string>();

  protected readonly currency = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected readonly locale = APP_CONFIG.NUMBER_FORMATS.LOCALE;
  protected readonly abs = Math.abs;
}
