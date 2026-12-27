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

const INR = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

/**
 * The account strip above the ledger, Tally style: opening + billed − paid = closing for the
 * party / company / project / period chosen. Payment status never changes these figures.
 * Billed is the gross bill (basic + GST, held or not); paid is the bank transfers only. TDS never
 * reaches the bank (26AS / 26Q, TDS Bank Account), so the account carries no TDS.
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
        hint: `Basic ${INR.format(balance.billedBasic)} + GST ${INR.format(balance.billedGst)}`,
        sign: '+',
        tone: 'billed',
      },
      {
        label: sideConfig.paidLabel,
        value: balance.paid,
        // Paid is the transfers alone, so the line only says something when a refund / loss
        // takes off it.
        hint: balance.recovered
          ? `Transfers ${INR.format(balance.paidTransfers)} − Advance refund / loss ${INR.format(balance.recovered)}`
          : '',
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
