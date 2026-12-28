import { APP_PERMISSION } from '@core/constants';
import { ICONS, ROUTES } from '@shared/constants';
import { IOptionDropdown, IPageHeaderConfig, ITabItem } from '@shared/types';
import { EInvoiceLedgerSide } from '../types/invoice-ledger.enum';
import { ETdsLedgerStatus } from '../types/tds-ledger.enum';
import { ITdsLedgerSideConfig } from '../types/tds-ledger.interface';
import { INVOICE_LEDGER_SIDE_CONFIG } from './invoice-ledger-side.config';

export const TDS_LEDGER_SIDE_CONFIG: Record<
  EInvoiceLedgerSide,
  ITdsLedgerSideConfig
> = {
  [EInvoiceLedgerSide.CONTRACTOR]: {
    side: EInvoiceLedgerSide.CONTRACTOR,
    ledgerSide: INVOICE_LEDGER_SIDE_CONFIG[EInvoiceLedgerSide.CONTRACTOR],
    partyLabel: 'Contractor',
    verifyForm: '26AS',
    hasChallan: false,
    pendingHint: 'Not yet seen in 26AS',
  },
  [EInvoiceLedgerSide.VENDOR]: {
    side: EInvoiceLedgerSide.VENDOR,
    ledgerSide: INVOICE_LEDGER_SIDE_CONFIG[EInvoiceLedgerSide.VENDOR],
    partyLabel: 'Vendor',
    verifyForm: '26Q',
    hasChallan: true,
    pendingHint: 'Challan not deposited yet',
  },
};

export const TDS_LEDGER_PAGE_HEADER_CONFIG: IPageHeaderConfig = {
  title: 'TDS Ledger',
  subtitle:
    'Every TDS deducted on contractor and vendor invoices, held in the TDS Bank Account — with its challan and 26Q / 26AS verification',
  showFinancialYear: true,
  showHeaderButton: false,
};

/** Contractor / vendor tabs; each is shown only with that side's TDS ledger permission. */
export function createTdsLedgerTabs(
  canViewContractor: boolean,
  canViewVendor: boolean
): ITabItem[] {
  return [
    {
      route: ROUTES.LEDGER.CONTRACTOR,
      label: 'Contractor TDS',
      icon: ICONS.PAYMENT.TAX,
      tooltip: 'TDS the client deducted on our sale invoices, verified in 26AS',
      visible: canViewContractor,
    },
    {
      route: ROUTES.LEDGER.VENDOR,
      label: 'Vendor TDS',
      icon: ICONS.PAYMENT.TAX,
      tooltip:
        'TDS we deducted on purchase invoices: challan deposit and 26Q verification',
      visible: canViewVendor,
    },
  ];
}

export const TDS_LEDGER_TAB_PERMISSIONS = {
  CONTRACTOR: APP_PERMISSION.LEDGER.TDS_CONTRACTOR_VIEW,
  VENDOR: APP_PERMISSION.LEDGER.TDS_VENDOR_VIEW,
} as const;

/** Status filter options; "Deposited" only applies to vendor TDS (challans). */
export function createTdsLedgerStatusOptions(
  sideConfig: ITdsLedgerSideConfig
): IOptionDropdown[] {
  return [
    { label: 'Pending', value: ETdsLedgerStatus.PENDING },
    ...(sideConfig.hasChallan
      ? [{ label: 'Deposited', value: ETdsLedgerStatus.DEPOSITED }]
      : []),
    {
      label: `Verified (${sideConfig.verifyForm})`,
      value: ETdsLedgerStatus.VERIFIED,
    },
  ];
}

/** Status cell label; the shared status map colours pending / deposited / verified. */
export const TDS_LEDGER_STATUS_LABELS: Record<ETdsLedgerStatus, string> = {
  [ETdsLedgerStatus.PENDING]: 'Pending',
  [ETdsLedgerStatus.DEPOSITED]: 'Deposited',
  [ETdsLedgerStatus.VERIFIED]: 'Verified',
};
