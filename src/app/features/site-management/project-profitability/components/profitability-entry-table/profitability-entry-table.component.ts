import { CurrencyPipe, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import { APP_CONFIG } from '@core/config';
import { EmptyMessagesComponent } from '@shared/components/empty-messages/empty-messages.component';
import { ICONS } from '@shared/constants';
import { PROFITABILITY_ENTRY_LIMIT } from '../../constants/profitability-entries.constants';
import { IProfitabilityEntryTable } from '../../types/profitability-detail.interface';
import { countLabel } from '../../utility/profitability-number.util';

/** Entries as a printed ledger: a line each, and the total. */
@Component({
  selector: 'app-profitability-entry-table',
  imports: [CurrencyPipe, DatePipe, EmptyMessagesComponent],
  templateUrl: './profitability-entry-table.component.html',
  styleUrl: './profitability-entry-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfitabilityEntryTableComponent {
  readonly table = input.required<IProfitabilityEntryTable>();

  protected readonly icons = ICONS;
  protected readonly currency = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected readonly locale = APP_CONFIG.NUMBER_FORMATS.LOCALE;
  protected readonly dateFormat = APP_CONFIG.DATE_FORMATS.DEFAULT;
  protected readonly countLabel = countLabel;

  /** A long list opens with its first entries; the totals always count all of them. */
  protected readonly showAll = linkedSignal({
    source: this.table,
    computation: () => false,
  });
  protected readonly isCut = computed(
    () =>
      !this.showAll() && this.table().rows.length > PROFITABILITY_ENTRY_LIMIT
  );
  protected readonly rows = computed(() =>
    this.isCut()
      ? this.table().rows.slice(0, PROFITABILITY_ENTRY_LIMIT)
      : this.table().rows
  );
}
