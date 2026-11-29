import { EInvoiceLedgerSide } from '../types/invoice-ledger.enum';
import { IInvoiceLedgerBalanceDto } from '../types/invoice-ledger.dto';
import {
  IInvoiceLedgerBalanceView,
  IInvoiceLedgerSideConfig,
} from '../types/invoice-ledger.interface';

const DAY_LABEL = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/** "2026-04-01" → "1 Apr 2026" (a plain date, no time-zone shift). */
const dayLabel = (isoDate: string): string => {
  const [year, month, day] = isoDate.split('-').map(Number);
  return DAY_LABEL.format(new Date(Date.UTC(year, month - 1, day)));
};

/**
 * The account strip above the ledger, Tally style: opening + billed − paid = closing for the
 * party / company / project / period chosen. Payment status never changes these figures.
 */
export const buildInvoiceLedgerBalanceView = (
  balance: IInvoiceLedgerBalanceDto,
  sideConfig: IInvoiceLedgerSideConfig
): IInvoiceLedgerBalanceView => {
  const isVendor = sideConfig.side === EInvoiceLedgerSide.VENDOR;
  const fromLabel = balance.from ? dayLabel(balance.from) : null;
  const toLabel = balance.to ? dayLabel(balance.to) : 'today';

  return {
    periodLabel: fromLabel
      ? `${fromLabel} – ${toLabel}`
      : `From the beginning – ${toLabel}`,
    figures: [
      {
        label: 'Opening balance',
        value: balance.opening,
        hint: fromLabel ? `as on ${fromLabel}` : 'nothing before the period',
        sign: '',
        tone: 'neutral',
      },
      {
        label: isVendor ? 'Purchases' : 'Sales',
        value: balance.billed,
        hint: 'invoices in the period (incl. GST, less TDS)',
        sign: '+',
        tone: 'billed',
      },
      {
        label: sideConfig.paidLabel,
        value: balance.paid,
        hint: 'bank transfers in the period, advances included',
        sign: '−',
        tone: 'paid',
      },
      {
        label: 'Closing balance',
        value: balance.closing,
        hint: `as on ${toLabel}`,
        sign: '=',
        tone: 'closing',
      },
    ],
    closingMeaning: isVendor
      ? 'Positive = payable to the vendor · negative = advance paid to the vendor'
      : 'Positive = receivable from the contractor · negative = received in advance',
  };
};
