import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  model,
} from '@angular/core';
import { AppConfigurationService } from '@shared/services';
import { getMappedValueFromArrayOfObjects } from '@shared/utility';
import { PROFITABILITY_ENTRY_TABS } from '../../constants/profitability-entries.constants';
import {
  IProfitabilityPayment,
  IProjectProfitabilityReport,
  TProfitabilityPaymentFilter,
} from '../../types/project-profitability.interface';
import { buildEntryTable } from '../../utility/profitability-entries.util';
import { countLabel } from '../../utility/profitability-number.util';
import { ProfitabilityEntryTableComponent } from '../profitability-entry-table/profitability-entry-table.component';

/** Every entry behind the page as a ledger: a tab per party, its bills and payments together. */
@Component({
  selector: 'app-profitability-details',
  imports: [ProfitabilityEntryTableComponent],
  templateUrl: './profitability-details.component.html',
  styleUrl: './profitability-details.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfitabilityDetailsComponent {
  private readonly appConfigurationService = inject(AppConfigurationService);

  readonly report = input.required<IProjectProfitabilityReport>();
  readonly payments = input.required<IProfitabilityPayment[]>();
  /** Open tab; the table above sets it when a party's entries are asked for. */
  readonly party = model.required<TProfitabilityPaymentFilter>();

  protected readonly tabs = PROFITABILITY_ENTRY_TABS;
  protected readonly tab = computed(
    () => this.tabs.find(tab => tab.key === this.party()) ?? this.tabs[0]
  );
  protected readonly table = computed(() =>
    buildEntryTable(this.report(), this.payments(), this.party(), category =>
      this.categoryLabel(category)
    )
  );
  protected readonly count = computed(() =>
    countLabel(this.table().rows.length, 'entry')
  );

  /** Configured label, tidied: "fooding_employee" → "Fooding employee". */
  private categoryLabel(value: string): string {
    const label = String(
      getMappedValueFromArrayOfObjects(
        this.appConfigurationService.expenseCategories(),
        value
      )
    ).replace(/_/g, ' ');
    return label.charAt(0).toUpperCase() + label.slice(1);
  }
}
