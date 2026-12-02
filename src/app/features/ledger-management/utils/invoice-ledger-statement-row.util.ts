import {
  IInvoiceLedgerStatementEntryDto,
  IInvoiceLedgerStatementResponseDto,
} from '../types/invoice-ledger.dto';
import {
  EInvoiceLedgerSide,
  EInvoiceLedgerStatementKind,
} from '../types/invoice-ledger.enum';
import {
  IInvoiceLedgerSideConfig,
  IInvoiceLedgerStatementRow,
} from '../types/invoice-ledger.interface';

const INR = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

/** "idfc_first_bank" → "IDFC First Bank"; short words (sbi, rbl, hdfc) are upper-cased. */
function bankLabel(bank: string | null | undefined): string {
  if (!bank) {
    return '';
  }
  return bank
    .split(/[_\s]+/)
    .filter(Boolean)
    .map(word =>
      word.length <= 4
        ? word.toUpperCase()
        : word[0].toUpperCase() + word.slice(1).toLowerCase()
    )
    .join(' ');
}

/** "TIB227 ₹37,800 · Advance 3720 ₹3,720": a voucher's transfers, summed per bill. */
function againstLabel(entry: IInvoiceLedgerStatementEntryDto): string {
  const totals = new Map<string, number>();
  for (const part of entry.info.against ?? []) {
    const ref = part.ref ?? 'On account';
    totals.set(ref, (totals.get(ref) ?? 0) + part.amount);
  }
  return [...totals]
    .map(([ref, amount]) => `${ref} ${INR.format(amount)}`)
    .join(' · ');
}

/** "Basic ₹48,000 + IGST 18% ₹8,640 · PO-00023 · Bikaner-3 · GST on hold". */
function billNarration(entry: IInvoiceLedgerStatementEntryDto): string {
  const { basic = 0, gst = 0, gstPercentage, gstType, isGstHold } = entry.info;
  const tax = `${gstType === 'IGST' ? 'IGST' : 'CGST + SGST'}${gstPercentage ? ` ${gstPercentage}%` : ''}`;
  return [
    gst
      ? `Basic ${INR.format(basic)} + ${tax} ${INR.format(gst)}`
      : `Basic ${INR.format(basic)}`,
    entry.info.poNumber,
    entry.info.siteName?.trim(),
    isGstHold && gst ? 'GST on hold' : '',
  ]
    .filter(Boolean)
    .join(' · ');
}

/** Particulars (the other side of the entry), voucher type and narration of one line. */
function describe(
  entry: IInvoiceLedgerStatementEntryDto,
  isVendor: boolean
): Pick<
  IInvoiceLedgerStatementRow,
  'particulars' | 'voucherType' | 'narration'
> {
  switch (entry.kind) {
    case EInvoiceLedgerStatementKind.BILL: {
      const pct =
        entry.info.gst && entry.info.gstPercentage
          ? ` ${entry.info.gstPercentage}%`
          : '';
      return {
        particulars: `${isVendor ? 'Purchase' : 'Sales'}${pct}`,
        voucherType: isVendor ? 'Purchase' : 'Sales',
        narration: billNarration(entry),
      };
    }
    case EInvoiceLedgerStatementKind.TDS:
      return {
        particulars: 'TDS deducted',
        voucherType: 'TDS',
        narration: [
          entry.info.tdsPercentage ? `@ ${entry.info.tdsPercentage}%` : '',
          entry.info.basic ? `on basic ${INR.format(entry.info.basic)}` : '',
        ]
          .filter(Boolean)
          .join(' '),
      };
    case EInvoiceLedgerStatementKind.GST:
      return {
        particulars: bankLabel(entry.info.bank) || 'Bank',
        voucherType: isVendor ? 'GST release' : 'GST receipt',
        narration: againstLabel(entry),
      };
    default:
      return {
        particulars: bankLabel(entry.info.bank) || 'Bank',
        voucherType: isVendor ? 'Payment' : 'Receipt',
        narration: againstLabel(entry),
      };
  }
}

/**
 * Account statement rows, Marg / Tally style. A vendor is a creditor: bills credit the account,
 * payments and TDS debit it, and a balance still owed is Cr. A contractor is a debtor: the other
 * way round, and a balance still owed is Dr. The first page opens with the opening balance and
 * the last one ends with the totals and the closing balance.
 */
export function buildLedgerStatementRows(
  response: IInvoiceLedgerStatementResponseDto,
  sideConfig: IInvoiceLedgerSideConfig,
  firstIndex: number
): IInvoiceLedgerStatementRow[] {
  const isVendor = sideConfig.side === EInvoiceLedgerSide.VENDOR;
  const sideOf = (balance: number): string => {
    if (Math.abs(balance) < 0.005) {
      return '';
    }
    return balance > 0 === isVendor ? 'Cr' : 'Dr';
  };
  const summary = (
    id: string,
    date: string | null,
    label: string,
    balance: number,
    debit = 0,
    credit = 0
  ): IInvoiceLedgerStatementRow => ({
    id,
    date,
    partyName: '',
    particulars: label,
    narration: '',
    voucherType: '',
    voucherNo: '',
    debit,
    credit,
    balance: Math.abs(balance),
    balanceSide: sideOf(balance),
    isSummary: true,
  });

  const rows = response.records.map((entry, index) => ({
    id: `${firstIndex + index}-${entry.kind}-${entry.ref ?? ''}`,
    date: entry.date,
    partyName: entry.party ?? '—',
    ...describe(entry, isVendor),
    voucherNo:
      entry.kind === EInvoiceLedgerStatementKind.PAYMENT ||
      entry.kind === EInvoiceLedgerStatementKind.GST
        ? `UTR ${entry.ref ?? '—'}`
        : (entry.ref ?? '—'),
    debit: isVendor ? entry.amountOut : entry.amountIn,
    credit: isVendor ? entry.amountIn : entry.amountOut,
    balance: Math.abs(entry.balance),
    balanceSide: sideOf(entry.balance),
    isSummary: false,
  }));

  const isFirstPage = firstIndex === 0;
  const isLastPage =
    firstIndex + response.records.length >= response.totalRecords;
  return [
    ...(isFirstPage
      ? [summary('opening', response.from, 'Opening balance', response.opening)]
      : []),
    ...rows,
    ...(isLastPage
      ? [
          summary(
            'closing',
            response.to,
            'Total · closing balance',
            response.closing,
            isVendor ? response.totalOut : response.totalIn,
            isVendor ? response.totalIn : response.totalOut
          ),
        ]
      : []),
  ];
}
