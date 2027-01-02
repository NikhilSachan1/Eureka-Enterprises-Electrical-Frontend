import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AppPermissionService } from '@core/services';
import { EmptyMessagesComponent } from '@shared/components/empty-messages/empty-messages.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { SectionLoaderComponent } from '@shared/components/section-loader/section-loader.component';
import { ICONS } from '@shared/constants';
import {
  COMPANY_PROFITABILITY_LEDGER_LINKS,
  COMPANY_PROFITABILITY_PAGE_HEADER_CONFIG,
} from '../../config/company-profitability.config';
import { CompanyPnlStore } from '../../services/company-pnl.store';
import { CompanyPnlMonthPickerComponent } from '../company-pnl-month-picker/company-pnl-month-picker.component';
import { CompanyPnlOverviewComponent } from '../company-pnl-overview/company-pnl-overview.component';
import { CompanyPnlTableComponent } from '../company-pnl-table/company-pnl-table.component';

/** Profit of the whole company for the financial year in the page header, or one month of it. */
@Component({
  selector: 'app-get-company-profitability',
  imports: [
    CompanyPnlMonthPickerComponent,
    CompanyPnlOverviewComponent,
    CompanyPnlTableComponent,
    EmptyMessagesComponent,
    PageHeaderComponent,
    SectionLoaderComponent,
  ],
  providers: [CompanyPnlStore],
  templateUrl: './get-company-profitability.component.html',
  styleUrl: './get-company-profitability.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetCompanyProfitabilityComponent {
  protected readonly store = inject(CompanyPnlStore);
  private readonly appPermissionService = inject(AppPermissionService);

  protected readonly icons = ICONS;
  protected readonly pageHeaderConfig =
    COMPANY_PROFITABILITY_PAGE_HEADER_CONFIG;
  protected readonly ledgerLinks = COMPANY_PROFITABILITY_LEDGER_LINKS.filter(
    link => this.appPermissionService.hasPermission(link.permission)
  );

  constructor() {
    // The dashboard opens the page on the month picked there.
    this.store.startWith(
      inject(ActivatedRoute).snapshot.queryParamMap.get('month')
    );
  }
}
