import { APP_PERMISSION } from '@core/constants';
import { ICONS, ROUTES } from '@shared/constants';
import { ITabItem } from '@shared/types';

/** Sub-tabs of the project workspace ledger; each needs its side's view permission. */
export function createInvoiceLedgerWorkspaceTabs(
  hasPermission: (permission: string) => boolean
): ITabItem[] {
  return [
    {
      route: ROUTES.LEDGER.CONTRACTOR,
      label: 'Contractor ledger',
      icon: ICONS.COMMON.FILE,
      visible: hasPermission(APP_PERMISSION.LEDGER.CONTRACTOR_VIEW),
    },
    {
      route: ROUTES.LEDGER.VENDOR,
      label: 'Vendor ledger',
      icon: ICONS.COMMON.FILE,
      visible: hasPermission(APP_PERMISSION.LEDGER.VENDOR_VIEW),
    },
  ];
}

/** Ledger filter fields the workspace filter bar already decides: the project, and so its company. */
export const INVOICE_LEDGER_WORKSPACE_HIDDEN_FILTER_FIELDS: string[] = [
  'projectName',
  'companyName',
];
