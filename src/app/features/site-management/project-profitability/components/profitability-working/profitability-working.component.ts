import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { APP_CONFIG } from '@core/config';
import { PROFITABILITY_WORKING_STATUS_LABEL } from '../../constants/profitability-working.constants';
import {
  IProfitabilityWorkingGroup,
  IProfitabilityWorkingSplit,
} from '../../types/project-profitability.interface';

/**
 * The working under one P&L statement line: where its starting amount went, then each step
 * and list, marked counted, left out or for reference.
 */
@Component({
  selector: 'app-profitability-working',
  imports: [CurrencyPipe],
  templateUrl: './profitability-working.component.html',
  styleUrl: './profitability-working.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfitabilityWorkingComponent {
  readonly working = input.required<IProfitabilityWorkingGroup[]>();
  readonly split = input<IProfitabilityWorkingSplit>();

  protected readonly currency = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected readonly locale = APP_CONFIG.NUMBER_FORMATS.LOCALE;
  protected readonly statusLabel = PROFITABILITY_WORKING_STATUS_LABEL;
}
