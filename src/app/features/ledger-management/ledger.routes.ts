import { Routes } from '@angular/router';
import { ROUTES } from '@shared/constants';
import { permissionGuard } from '@core/guards';
import { APP_PERMISSION } from '@core/constants';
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

/**
 * Contractor and vendor ledger tabs of the project workspace: the same pages as above, narrowed
 * to the project picked in the workspace filter bar.
 */
export const PROJECT_WORKSPACE_LEDGER_ROUTES: Routes = [
  {
    path: ROUTES.SITE.PROJECT.CONTRACTOR_LEDGER,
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
    path: ROUTES.SITE.PROJECT.VENDOR_LEDGER,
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
