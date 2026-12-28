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

/**
 * TDS ledger tabs: contractor and vendor TDS share one page, the route picks the side; each needs
 * that side's ledger permission. The page host (header + tabs) opens the first tab the user can
 * see.
 */
export const TDS_LEDGER_ROUTES: Routes = [
  {
    path: ROUTES.LEDGER.CONTRACTOR,
    loadComponent: () =>
      import('./components/get-tds-ledger/get-tds-ledger.component').then(
        m => m.GetTdsLedgerComponent
      ),
    canActivate: [permissionGuard],
    data: {
      permissions: [APP_PERMISSION.LEDGER.TDS_CONTRACTOR_VIEW],
      ledgerSide: EInvoiceLedgerSide.CONTRACTOR,
    },
  },
  {
    path: ROUTES.LEDGER.VENDOR,
    loadComponent: () =>
      import('./components/get-tds-ledger/get-tds-ledger.component').then(
        m => m.GetTdsLedgerComponent
      ),
    canActivate: [permissionGuard],
    data: {
      permissions: [APP_PERMISSION.LEDGER.TDS_VENDOR_VIEW],
      ledgerSide: EInvoiceLedgerSide.VENDOR,
    },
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
  {
    path: ROUTES.LEDGER.TDS,
    loadComponent: () =>
      import('./components/tds-ledger-shell/tds-ledger-shell.component').then(
        m => m.TdsLedgerShellComponent
      ),
    canActivate: [permissionGuard],
    data: {
      permissions: [
        APP_PERMISSION.LEDGER.TDS_CONTRACTOR_VIEW,
        APP_PERMISSION.LEDGER.TDS_VENDOR_VIEW,
      ],
    },
    children: TDS_LEDGER_ROUTES,
  },
];
