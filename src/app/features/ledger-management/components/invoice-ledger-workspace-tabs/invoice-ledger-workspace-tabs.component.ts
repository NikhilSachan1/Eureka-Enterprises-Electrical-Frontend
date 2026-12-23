import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AppPermissionService } from '@core/services';
import { NavTabsComponent } from '@shared/components/nav-tabs/nav-tabs.component';
import { ETabLayout, ETabMode, ETabTier, ITabItem } from '@shared/types';
import { createInvoiceLedgerWorkspaceTabs } from '../../config';

/** Ledger tab of the project workspace: contractor and vendor ledger as sub-tabs. */
@Component({
  selector: 'app-invoice-ledger-workspace-tabs',
  imports: [NavTabsComponent],
  templateUrl: './invoice-ledger-workspace-tabs.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvoiceLedgerWorkspaceTabsComponent {
  private readonly appPermissionService = inject(AppPermissionService);

  protected readonly tabMode = ETabMode.ROUTER_OUTLET;
  protected readonly tabLayout = ETabLayout.HORIZONTAL;
  protected readonly tabTier = ETabTier.SECONDARY;
  protected readonly tabs: ITabItem[] = createInvoiceLedgerWorkspaceTabs(
    permission => this.appPermissionService.hasPermission(permission)
  );
}
