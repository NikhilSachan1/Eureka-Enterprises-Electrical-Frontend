import { ICONS, ROUTES } from '@shared/constants';
import { ITabItem } from '@shared/types';

/** The ledger's view tabs (shared nav tabs, router mode): invoice-wise or account statement. */
export const INVOICE_LEDGER_VIEW_TABS: ITabItem[] = [
  {
    route: ROUTES.LEDGER.INVOICES,
    label: 'Invoice-wise',
    icon: ICONS.COMMON.TABLE,
    tooltip: 'One row per bill: GST, TDS, paid and outstanding',
  },
  {
    route: ROUTES.LEDGER.STATEMENT,
    label: 'Account statement',
    icon: ICONS.COMMON.BOOK,
    tooltip:
      'Marg / Tally style: every voucher in date order with a running Dr / Cr balance',
  },
];

/** Bar above the statement table. */
export const INVOICE_LEDGER_STATEMENT_BAR = {
  title: 'Account statement',
  subtitle:
    'Bills at gross value, TDS, payments and GST transfers in date order. Payment status and search do not apply to an account.',
  /** Added to the subtitle only for those who can export. */
  exportHint:
    'Export it as a PDF, or as an interactive file that can be filtered again offline.',
};
