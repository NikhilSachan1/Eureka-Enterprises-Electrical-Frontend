import { Routes } from '@angular/router';
import { APP_PERMISSION } from '@core/constants';
import { permissionGuard } from '@core/guards';
import { ROUTES } from '@shared/constants';
import { EDocContext } from './types/doc.enum';
import { firstWorkspaceDocRedirect } from './shared/utils/workspace-doc-tabs.util';
import { GST_MANAGEMENT_ROUTES } from './sub-features/gst-management/gst.routes';
import { TDS_MANAGEMENT_ROUTES } from './sub-features/tds-management/tds.routes';

const { WORKSPACE_DOC } = ROUTES.SITE.PROJECT;
const {
  PO_DOC,
  ADVANCE_PAYMENT_DOC,
  JMC_DOC,
  REPORT_DOC,
  INVOICE_DOC,
  PAYMENT_REQUEST_DOC,
  BOOK_PAYMENT_DOC,
  BANK_TRANSFER_DOC,
  DOCUMENT_STATUS,
} = APP_PERMISSION;

/** Sales (contractor): PO tracker, PO, Advance (money received before the invoice), JMC, Report, Invoice, Bank Transfer, GST, TDS, Retained. */
const DOC_WORKSPACE_SALES_CHILDREN: Routes = [
  {
    path: WORKSPACE_DOC.PO_TRACKER,
    loadComponent: () =>
      import(
        './sub-features/bill-management/components/get-bill/get-bill.component'
      ).then(m => m.GetBillComponent),
    canActivate: [permissionGuard],
    data: { permissions: [DOCUMENT_STATUS.TABLE_VIEW] },
  },
  {
    path: WORKSPACE_DOC.PO,
    loadComponent: () =>
      import(
        './sub-features/po-management/components/get-po/get-po.component'
      ).then(m => m.GetPoComponent),
    canActivate: [permissionGuard],
    data: { permissions: [PO_DOC.TABLE_VIEW] },
  },
  {
    path: WORKSPACE_DOC.ADVANCE_PAYMENT,
    loadComponent: () =>
      import(
        './sub-features/advance-payment-management/components/get-advance-payment/get-advance-payment.component'
      ).then(m => m.GetAdvancePaymentComponent),
    canActivate: [permissionGuard],
    data: { permissions: [ADVANCE_PAYMENT_DOC.TABLE_VIEW] },
  },
  {
    path: WORKSPACE_DOC.JMC,
    loadComponent: () =>
      import(
        './sub-features/jmc-management/components/get-jmc/get-jmc.component'
      ).then(m => m.GetJmcComponent),
    canActivate: [permissionGuard],
    data: { permissions: [JMC_DOC.TABLE_VIEW] },
  },
  {
    path: WORKSPACE_DOC.REPORT,
    loadComponent: () =>
      import(
        './sub-features/report-management/components/get-report/get-report.component'
      ).then(m => m.GetReportComponent),
    canActivate: [permissionGuard],
    data: { permissions: [REPORT_DOC.TABLE_VIEW] },
  },
  {
    path: WORKSPACE_DOC.INVOICE,
    loadComponent: () =>
      import(
        './sub-features/invoice-management/components/get-invoice/get-invoice.component'
      ).then(m => m.GetInvoiceComponent),
    canActivate: [permissionGuard],
    data: { permissions: [INVOICE_DOC.TABLE_VIEW] },
  },
  {
    path: WORKSPACE_DOC.BANK_TRANSFER,
    loadComponent: () =>
      import(
        './sub-features/bank-transfer-management/components/get-bank-transfer/get-bank-transfer.component'
      ).then(m => m.GetBankTransferComponent),
    canActivate: [permissionGuard],
    data: { permissions: [BANK_TRANSFER_DOC.TABLE_VIEW] },
  },
  ...GST_MANAGEMENT_ROUTES,
  ...TDS_MANAGEMENT_ROUTES,
  {
    path: WORKSPACE_DOC.LOSS,
    loadComponent: () =>
      import(
        './sub-features/advance-loss-management/components/get-advance-loss/get-advance-loss.component'
      ).then(m => m.GetAdvanceLossComponent),
    canActivate: [permissionGuard],
    data: { permissions: [ADVANCE_PAYMENT_DOC.TABLE_VIEW] },
  },
];

/** Purchase (vendor): same as sales + Advance Payment, Payment Request, and Book Payment. */
const DOC_WORKSPACE_PURCHASE_CHILDREN: Routes = [
  {
    path: WORKSPACE_DOC.PO_TRACKER,
    loadComponent: () =>
      import(
        './sub-features/bill-management/components/get-bill/get-bill.component'
      ).then(m => m.GetBillComponent),
    canActivate: [permissionGuard],
    data: { permissions: [DOCUMENT_STATUS.TABLE_VIEW] },
  },
  {
    path: WORKSPACE_DOC.PO,
    loadComponent: () =>
      import(
        './sub-features/po-management/components/get-po/get-po.component'
      ).then(m => m.GetPoComponent),
    canActivate: [permissionGuard],
    data: { permissions: [PO_DOC.TABLE_VIEW] },
  },
  {
    path: WORKSPACE_DOC.ADVANCE_PAYMENT,
    loadComponent: () =>
      import(
        './sub-features/advance-payment-management/components/get-advance-payment/get-advance-payment.component'
      ).then(m => m.GetAdvancePaymentComponent),
    canActivate: [permissionGuard],
    data: { permissions: [ADVANCE_PAYMENT_DOC.TABLE_VIEW] },
  },
  {
    path: WORKSPACE_DOC.JMC,
    loadComponent: () =>
      import(
        './sub-features/jmc-management/components/get-jmc/get-jmc.component'
      ).then(m => m.GetJmcComponent),
    canActivate: [permissionGuard],
    data: { permissions: [JMC_DOC.TABLE_VIEW] },
  },
  {
    path: WORKSPACE_DOC.REPORT,
    loadComponent: () =>
      import(
        './sub-features/report-management/components/get-report/get-report.component'
      ).then(m => m.GetReportComponent),
    canActivate: [permissionGuard],
    data: { permissions: [REPORT_DOC.TABLE_VIEW] },
  },
  {
    path: WORKSPACE_DOC.INVOICE,
    loadComponent: () =>
      import(
        './sub-features/invoice-management/components/get-invoice/get-invoice.component'
      ).then(m => m.GetInvoiceComponent),
    canActivate: [permissionGuard],
    data: { permissions: [INVOICE_DOC.TABLE_VIEW] },
  },
  {
    path: WORKSPACE_DOC.PAYMENT_REQUEST,
    loadComponent: () =>
      import(
        './sub-features/payment-request-management/components/get-payment-request/get-payment-request.component'
      ).then(m => m.GetPaymentRequestComponent),
    canActivate: [permissionGuard],
    data: { permissions: [PAYMENT_REQUEST_DOC.TABLE_VIEW] },
  },
  {
    path: WORKSPACE_DOC.BOOK_PAYMENT,
    loadComponent: () =>
      import(
        './sub-features/book-payment-management/components/get-book-payment/get-book-payment.component'
      ).then(m => m.GetBookPaymentComponent),
    canActivate: [permissionGuard],
    data: { permissions: [BOOK_PAYMENT_DOC.TABLE_VIEW] },
  },
  {
    path: WORKSPACE_DOC.BANK_TRANSFER,
    loadComponent: () =>
      import(
        './sub-features/bank-transfer-management/components/get-bank-transfer/get-bank-transfer.component'
      ).then(m => m.GetBankTransferComponent),
    canActivate: [permissionGuard],
    data: { permissions: [BANK_TRANSFER_DOC.TABLE_VIEW] },
  },
  ...GST_MANAGEMENT_ROUTES,
  ...TDS_MANAGEMENT_ROUTES,
  {
    path: WORKSPACE_DOC.LOSS,
    loadComponent: () =>
      import(
        './sub-features/advance-loss-management/components/get-advance-loss/get-advance-loss.component'
      ).then(m => m.GetAdvanceLossComponent),
    canActivate: [permissionGuard],
    data: { permissions: [ADVANCE_PAYMENT_DOC.TABLE_VIEW] },
  },
];

/** Project workspace: contractor (sales) documents. */
export const DOC_MANAGEMENT_CONTRACTOR_DOC_ROUTES: Routes = [
  {
    // No component of its own: the documents open in the workspace outlet, picked from its menu.
    path: ROUTES.SITE.PROJECT.CONTRACTOR_DOC,
    data: { docContext: EDocContext.SALES },
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: firstWorkspaceDocRedirect(EDocContext.SALES),
      },
      ...DOC_WORKSPACE_SALES_CHILDREN,
    ],
  },
];

/** Project workspace: vendor (purchase) documents. */
export const DOC_MANAGEMENT_VENDOR_DOC_ROUTES: Routes = [
  {
    path: ROUTES.SITE.PROJECT.VENDOR_DOC,
    data: { docContext: EDocContext.PURCHASE },
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: firstWorkspaceDocRedirect(EDocContext.PURCHASE),
      },
      ...DOC_WORKSPACE_PURCHASE_CHILDREN,
    ],
  },
];
