import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AppPermissionService } from '@core/services';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { ICONS, ROUTES } from '@shared/constants';
import { ETabLayout, ETabMode, ETabTier, ITabItem } from '@shared/types';
import { NavTabsComponent } from '@shared/components/nav-tabs/nav-tabs.component';
import { EDocContext } from '../../types/doc.enum';

@Component({
  selector: 'app-doc-integration',
  standalone: true,
  imports: [NavTabsComponent],
  templateUrl: './doc-integration.component.html',
  styleUrl: './doc-integration.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocIntegrationComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly appPermissionService = inject(AppPermissionService);

  /** From parent route `data.docContext` (contractor-doc / vendor-doc). */
  private readonly docContext = this.route.snapshot.data[
    'docContext'
  ] as EDocContext;

  protected readonly tabModeType = ETabMode.ROUTER_OUTLET;
  protected readonly tabLayoutType = ETabLayout.HORIZONTAL;
  protected readonly tabTierType = ETabTier.SECONDARY;

  protected readonly docItems = computed((): ITabItem[] => {
    const ctx = this.docContext;
    const {
      PO_DOC,
      ADVANCE_PAYMENT_DOC,
      JMC_DOC,
      REPORT_DOC,
      INVOICE_DOC,
      PAYMENT_REQUEST_DOC,
      BOOK_PAYMENT_DOC,
      BANK_TRANSFER_DOC,
      GST,
      TDS,
      DOCUMENT_STATUS,
    } = APP_PERMISSION;

    return [
      {
        // PO tracker: one row per JMC with its next step, the place to start.
        route: ROUTES.SITE.PROJECT.WORKSPACE_DOC.PO_TRACKER,
        label: 'PO tracker',
        icon: ICONS.COMMON.LIST,
        // Backend permission: the same one its API (po-breakdown) checks.
        visible: this.appPermissionService.hasPermission(
          DOCUMENT_STATUS.TABLE_VIEW
        ),
      },
      {
        route: ROUTES.SITE.PROJECT.WORKSPACE_DOC.PO,
        label: 'PO',
        icon: ICONS.COMMON.FILE,
        visible: this.appPermissionService.hasPermission(PO_DOC.TABLE_VIEW),
      },
      {
        route: ROUTES.SITE.PROJECT.WORKSPACE_DOC.ADVANCE_PAYMENT,
        // Purchase: paid to the vendor before the invoice. Sales: received from the contractor.
        label:
          ctx === EDocContext.SALES ? 'Advance Received' : 'Advance Payment',
        icon: ICONS.PAYROLL.WALLET,
        visible: this.appPermissionService.hasPermission(
          ADVANCE_PAYMENT_DOC.TABLE_VIEW
        ),
      },
      {
        route: ROUTES.SITE.PROJECT.WORKSPACE_DOC.JMC,
        label: 'JMC',
        icon: ICONS.COMMON.FILE,
        visible: this.appPermissionService.hasPermission(JMC_DOC.TABLE_VIEW),
      },
      {
        route: ROUTES.SITE.PROJECT.WORKSPACE_DOC.REPORT,
        label: 'Report',
        icon: ICONS.COMMON.CHART,
        visible: this.appPermissionService.hasPermission(REPORT_DOC.TABLE_VIEW),
      },
      {
        route: ROUTES.SITE.PROJECT.WORKSPACE_DOC.INVOICE,
        label: 'Invoice',
        icon: ICONS.COMMON.FILE,
        visible: this.appPermissionService.hasPermission(
          INVOICE_DOC.TABLE_VIEW
        ),
      },
      {
        route: ROUTES.SITE.PROJECT.WORKSPACE_DOC.PAYMENT_REQUEST,
        label: 'Payment Request',
        icon: ICONS.COMMON.FILE,
        visible:
          ctx === EDocContext.PURCHASE &&
          this.appPermissionService.hasPermission(
            PAYMENT_REQUEST_DOC.TABLE_VIEW
          ),
      },
      {
        route: ROUTES.SITE.PROJECT.WORKSPACE_DOC.BOOK_PAYMENT,
        label: 'Book Payment',
        icon: ICONS.COMMON.BOOK,
        visible:
          ctx === EDocContext.PURCHASE &&
          this.appPermissionService.hasPermission(BOOK_PAYMENT_DOC.TABLE_VIEW),
      },
      {
        route: ROUTES.SITE.PROJECT.WORKSPACE_DOC.BANK_TRANSFER,
        label: ctx === EDocContext.SALES ? 'Bank Received' : 'Bank Transfer',
        icon: ICONS.COMMON.ARROW_RIGHT_LEFT,
        visible: this.appPermissionService.hasPermission(
          BANK_TRANSFER_DOC.TABLE_VIEW
        ),
      },
      {
        route: ROUTES.SITE.PROJECT.GST_SUMMARY,
        label: 'GST Summary',
        icon: ICONS.COMMON.TAG,
        visible: this.appPermissionService.hasPermission(GST.TABLE_VIEW),
      },
      {
        route: ROUTES.SITE.PROJECT.TDS_SUMMARY,
        label: 'TDS Summary',
        icon: ICONS.COMMON.TAG,
        visible: this.appPermissionService.hasPermission(TDS.TABLE_VIEW),
      },
      {
        // Purchase: vendor advance that will not come back (loss).
        // Sales: contractor advance we keep instead of refunding (retained, money in).
        route: ROUTES.SITE.PROJECT.WORKSPACE_DOC.LOSS,
        label: ctx === EDocContext.SALES ? 'Retained' : 'Loss',
        icon: ICONS.COMMON.ARROW_DOWN,
        visible: this.appPermissionService.hasPermission(
          ADVANCE_PAYMENT_DOC.TABLE_VIEW
        ),
      },
    ];
  });
}
