import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AppPermissionService } from '@core/services';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { NavTabsComponent } from '@shared/components/nav-tabs/nav-tabs.component';
import {
  createTdsLedgerTabs,
  TDS_LEDGER_PAGE_HEADER_CONFIG,
  TDS_LEDGER_TAB_PERMISSIONS,
} from '../../config/tds-ledger.config';

/**
 * TDS Ledger page: header and the contractor / vendor tabs (child routes, each with its own
 * ledger permission); the open tab's TDS list renders below.
 */
@Component({
  selector: 'app-tds-ledger-shell',
  imports: [PageHeaderComponent, NavTabsComponent],
  templateUrl: './tds-ledger-shell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TdsLedgerShellComponent {
  private readonly appPermissionService = inject(AppPermissionService);

  protected readonly pageHeaderConfig = TDS_LEDGER_PAGE_HEADER_CONFIG;
  protected readonly tabs = createTdsLedgerTabs(
    this.appPermissionService.hasPermission(
      TDS_LEDGER_TAB_PERMISSIONS.CONTRACTOR
    ),
    this.appPermissionService.hasPermission(TDS_LEDGER_TAB_PERMISSIONS.VENDOR)
  );
}
