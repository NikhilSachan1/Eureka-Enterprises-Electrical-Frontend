import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { APP_CONFIG } from '@core/config';
import { IInvoiceLedgerBalanceView } from '../../types/invoice-ledger.interface';

/**
 * Opening + billed − paid = closing, above the invoice table. Driven only by party, company,
 * project and period — the payment-status filter changes the rows, never these figures.
 */
@Component({
  selector: 'app-invoice-ledger-balance',
  imports: [CurrencyPipe],
  templateUrl: './invoice-ledger-balance.component.html',
  styleUrl: './invoice-ledger-balance.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvoiceLedgerBalanceComponent {
  readonly view = input<IInvoiceLedgerBalanceView | null>(null);
  readonly loading = input(false);

  protected readonly currencyCode = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
}
