import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { ROUTES } from '@shared/constants';
import { permissionGuard } from '@core/guards';
import { APP_PERMISSION } from '@core/constants';
import { AppPermissionService } from '@core/services/app-permission.service';
import {
  EInvoiceLedgerSide,
  EInvoiceLedgerView,
} from './types/invoice-ledger.enum';

/**
 * The ledger's two tabs, as child routes of a side: invoice-wise and account statement. They
 * carry no component of their own: the side's page reads `ledgerView` from the active child and
 * keeps its filters while the tab changes. A link to the side opens the invoice-wise tab.
 */
export const LEDGER_VIEW_ROUTES: Routes = [
  {
    path: '',
    redirectTo: ROUTES.LEDGER.INVOICES,
    pathMatch: 'full',
  },
  {
    path: ROUTES.LEDGER.INVOICES,
    data: { ledgerView: EInvoiceLedgerView.INVOICES },
    children: [],
  },
  {
    path: ROUTES.LEDGER.STATEMENT,
    data: { ledgerView: EInvoiceLedgerView.STATEMENT },
    children: [],
  },
];

/** Contractor (SALE) and vendor (PURCHASE) ledgers share one page; the route picks the side. */
export const LEDGER_MANAGEMENT_ROUTES: Routes = [
  {
    path: '',
    redirectTo: ROUTES.LEDGER.CONTRACTOR,
    pathMatch: 'full',
  },
  {
    path: ROUTES.LEDGER.CONTRACTOR,
    loadComponent: () =>
      import(
        './components/get-invoice-ledger/get-invoice-ledger.component'
      ).then(m => m.GetInvoiceLedgerComponent),
    canActivate: [permissionGuard],
    data: {
      permissions: [APP_PERMISSION.LEDGER.CONTRACTOR_VIEW],
      ledgerSide: EInvoiceLedgerSide.CONTRACTOR,
    },
    children: LEDGER_VIEW_ROUTES,
  },
  {
    path: ROUTES.LEDGER.VENDOR,
    loadComponent: () =>
      import(
        './components/get-invoice-ledger/get-invoice-ledger.component'
      ).then(m => m.GetInvoiceLedgerComponent),
    canActivate: [permissionGuard],
    data: {
      permissions: [APP_PERMISSION.LEDGER.VENDOR_VIEW],
      ledgerSide: EInvoiceLedgerSide.VENDOR,
    },
    children: LEDGER_VIEW_ROUTES,
  },
];

/** Inside the project workspace a link to the ledger opens the first side the user may see. */
const firstWorkspaceLedgerSide = (): string =>
  inject(AppPermissionService).hasPermission(
    APP_PERMISSION.LEDGER.CONTRACTOR_VIEW
  )
    ? ROUTES.LEDGER.CONTRACTOR
    : ROUTES.LEDGER.VENDOR;

/**
 * Ledger tab of the project workspace: the same contractor and vendor ledger pages as above, as
 * sub-tabs, narrowed to the project picked in the workspace filter bar.
 */
export const PROJECT_WORKSPACE_LEDGER_ROUTES: Routes = [
  {
    path: ROUTES.SITE.PROJECT.LEDGER,
    loadComponent: () =>
      import(
        './components/invoice-ledger-workspace-tabs/invoice-ledger-workspace-tabs.component'
      ).then(m => m.InvoiceLedgerWorkspaceTabsComponent),
    canActivate: [permissionGuard],
    data: {
      permissions: [
        APP_PERMISSION.LEDGER.CONTRACTOR_VIEW,
        APP_PERMISSION.LEDGER.VENDOR_VIEW,
      ],
    },
    children: [
      { path: '', redirectTo: firstWorkspaceLedgerSide, pathMatch: 'full' },
      ...LEDGER_MANAGEMENT_ROUTES.filter(route => route.path !== ''),
    ],
  },
];
