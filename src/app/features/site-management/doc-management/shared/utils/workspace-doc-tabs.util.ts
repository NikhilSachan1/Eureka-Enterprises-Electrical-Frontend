import { inject } from '@angular/core';
import { RedirectFunction } from '@angular/router';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { AppPermissionService } from '@core/services';
import { ICONS, ROUTES } from '@shared/constants';
import { ITabItem } from '@shared/types';
import { EDocContext } from '../../types/doc.enum';
import { WORKSPACE_DOC_TAB_SECTIONS as SECTIONS } from '../constants/workspace-doc-tabs.constants';

/**
 * Document tabs of one side of the project workspace, in working order: PO tracker, PO, advance,
 * JMC, report, invoice, (payment request, booking), bank transfer, GST, TDS, loss / retained.
 * Routes are relative to that side's route (`contractor-doc` / `vendor-doc`).
 */
export function buildWorkspaceDocTabs(
  ctx: EDocContext,
  permissions: AppPermissionService
): ITabItem[] {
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
  const { WORKSPACE_DOC, GST_SUMMARY, TDS_SUMMARY } = ROUTES.SITE.PROJECT;
  const isSales = ctx === EDocContext.SALES;
  const party = isSales ? 'contractor' : 'vendor';

  return [
    {
      // PO tracker: one row per JMC with its next step, the place to start.
      route: WORKSPACE_DOC.PO_TRACKER,
      label: 'PO tracker',
      section: SECTIONS.START,
      description: 'Every JMC with its next step',
      icon: ICONS.COMMON.LIST,
      // Backend permission: the same one its API (po-breakdown) checks.
      visible: permissions.hasPermission(DOCUMENT_STATUS.TABLE_VIEW),
    },
    {
      route: WORKSPACE_DOC.PO,
      label: 'PO',
      section: SECTIONS.DOCUMENTS,
      description: `Purchase orders with the ${party}`,
      icon: ICONS.COMMON.FILE,
      visible: permissions.hasPermission(PO_DOC.TABLE_VIEW),
    },
    {
      route: WORKSPACE_DOC.ADVANCE_PAYMENT,
      // Purchase: paid to the vendor before the invoice. Sales: received from the contractor.
      label: isSales ? 'Advance Received' : 'Advance Payment',
      section: SECTIONS.MONEY,
      description: isSales
        ? 'Money received before the invoice'
        : 'Money paid before the invoice',
      icon: ICONS.PAYROLL.WALLET,
      visible: permissions.hasPermission(ADVANCE_PAYMENT_DOC.TABLE_VIEW),
    },
    {
      route: WORKSPACE_DOC.JMC,
      label: 'JMC',
      section: SECTIONS.DOCUMENTS,
      description: 'Joint measurement of the work done',
      icon: ICONS.COMMON.FILE,
      visible: permissions.hasPermission(JMC_DOC.TABLE_VIEW),
    },
    {
      route: WORKSPACE_DOC.REPORT,
      label: 'Report',
      section: SECTIONS.DOCUMENTS,
      description: 'Site reports behind the invoice',
      icon: ICONS.COMMON.CHART,
      visible: permissions.hasPermission(REPORT_DOC.TABLE_VIEW),
    },
    {
      route: WORKSPACE_DOC.INVOICE,
      label: 'Invoice',
      section: SECTIONS.DOCUMENTS,
      description: isSales
        ? 'Bills raised on the contractor'
        : 'Bills from the vendor',
      icon: ICONS.COMMON.FILE,
      visible: permissions.hasPermission(INVOICE_DOC.TABLE_VIEW),
    },
    {
      route: WORKSPACE_DOC.PAYMENT_REQUEST,
      label: 'Payment Request',
      section: SECTIONS.MONEY,
      description: 'Requests to pay a vendor invoice',
      icon: ICONS.COMMON.FILE,
      visible:
        !isSales && permissions.hasPermission(PAYMENT_REQUEST_DOC.TABLE_VIEW),
    },
    {
      route: WORKSPACE_DOC.BOOK_PAYMENT,
      label: 'Book Payment',
      section: SECTIONS.MONEY,
      description: 'Approved payments waiting for transfer',
      icon: ICONS.COMMON.BOOK,
      visible:
        !isSales && permissions.hasPermission(BOOK_PAYMENT_DOC.TABLE_VIEW),
    },
    {
      route: WORKSPACE_DOC.BANK_TRANSFER,
      label: isSales ? 'Bank Received' : 'Bank Transfer',
      section: SECTIONS.MONEY,
      description: isSales
        ? 'Money in from the contractor'
        : 'Money out to the vendor',
      icon: ICONS.COMMON.ARROW_RIGHT_LEFT,
      visible: permissions.hasPermission(BANK_TRANSFER_DOC.TABLE_VIEW),
    },
    {
      route: GST_SUMMARY,
      label: 'GST Summary',
      section: SECTIONS.TAX,
      description: 'GST register, verification and held GST',
      icon: ICONS.COMMON.TAG,
      visible: permissions.hasPermission(GST.TABLE_VIEW),
    },
    {
      route: TDS_SUMMARY,
      label: 'TDS Summary',
      section: SECTIONS.TAX,
      description: isSales
        ? 'TDS kept by the contractor, 26AS'
        : 'TDS we deduct, challan and 26Q',
      icon: ICONS.COMMON.TAG,
      visible: permissions.hasPermission(TDS.TABLE_VIEW),
    },
    {
      // Purchase: vendor advance that will not come back (loss).
      // Sales: contractor advance we keep instead of refunding (retained, money in).
      route: WORKSPACE_DOC.LOSS,
      label: isSales ? 'Retained' : 'Loss',
      section: SECTIONS.MONEY,
      description: isSales
        ? 'Contractor advance we keep'
        : 'Vendor advance that will not come back',
      icon: ICONS.COMMON.ARROW_DOWN,
      visible: permissions.hasPermission(ADVANCE_PAYMENT_DOC.TABLE_VIEW),
    },
  ];
}

/**
 * Redirect of a side's own path (`contractor-doc`, `vendor-doc`): its first document tab the user
 * can see, so opening the side on its own still lands on a list.
 */
export function firstWorkspaceDocRedirect(ctx: EDocContext): RedirectFunction {
  return () => {
    const tabs = buildWorkspaceDocTabs(ctx, inject(AppPermissionService));
    return (tabs.find(tab => tab.visible !== false) ?? tabs[0]).route;
  };
}
