import { CurrencyPipe, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
} from '@angular/core';
import { APP_CONFIG } from '@core/config';
import {
  IProfitabilityLedger,
  TProfitabilityParty,
} from '../../types/project-profitability.interface';

/** The project in one table: bills, bank and pending per party. A row opens into its sums. */
@Component({
  selector: 'app-profitability-ledger',
  imports: [CurrencyPipe, NgTemplateOutlet],
  templateUrl: './profitability-ledger.component.html',
  styleUrl: './profitability-ledger.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfitabilityLedgerComponent {
  readonly ledger = input.required<IProfitabilityLedger>();
  /** The entries of a party are asked for. */
  readonly openEntries = output<TProfitabilityParty>();

  protected readonly currency = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected readonly locale = APP_CONFIG.NUMBER_FORMATS.LOCALE;
  protected readonly abs = Math.abs;
  /** Rows showing how their figures are worked out. */
  protected readonly openRows = signal<ReadonlySet<TProfitabilityParty>>(
    new Set()
  );

  protected toggle(key: TProfitabilityParty): void {
    this.openRows.update(open => {
      const next = new Set(open);
      if (!next.delete(key)) {
        next.add(key);
      }
      return next;
    });
  }

  /** Sign before a figure; money going the other way of its row turns it. */
  protected signOf(amount: number, sign: '' | '+' | '−'): string {
    if (!amount || !sign) {
      return '';
    }
    return amount > 0 === (sign === '+') ? '+' : '−';
  }

  protected toggleAll(): void {
    const { rows } = this.ledger();
    this.openRows.update(open =>
      open.size === rows.length ? new Set() : new Set(rows.map(row => row.key))
    );
  }
}
