import { ICONS } from '@shared/constants';
import type { IDocWorkspaceContextView } from '@features/site-management/doc-management/shared/types/doc-workspace-context.interface';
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
  IInvoiceLedgerStatementFigure,
  IInvoiceLedgerStatementRow,
} from '../types/invoice-ledger.interface';

const INR = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

type IStatementSite = NonNullable<
  IInvoiceLedgerStatementEntryDto['info']['sites']
>[number];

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

/** A voucher's transfers, summed per bill (one bill can get two transfers in one voucher). */
function allocationsOf(
  entry: IInvoiceLedgerStatementEntryDto
): IInvoiceLedgerStatementFigure[] {
  const totals = new Map<string, number>();
  for (const part of entry.info.against ?? []) {
    const ref = part.ref ?? 'On account';
    totals.set(ref, (totals.get(ref) ?? 0) + part.amount);
  }
  return [...totals].map(([label, amount]) => ({ label, amount }));
}

/**
 * Client and project, as on the invoice-wise table. A payment that paid bills of several
 * projects reads "3 projects" with their names underneath.
 */
function workspaceOf(
  entry: IInvoiceLedgerStatementEntryDto
): IDocWorkspaceContextView | null {
  const sites: IStatementSite[] = entry.info.sites?.length
    ? entry.info.sites
    : [entry.info];
  const named = sites.filter(site => site.siteName);
  if (!named.length) {
    return null;
  }
  const companies = [
    ...new Set(named.map(site => site.companyName).filter(Boolean)),
  ];
  const companyName =
    companies.length === 1 ? (companies[0] ?? '—') : 'Several clients';
  if (named.length === 1) {
    const [site] = named;
    return {
      companyName,
      projectName: site.siteName?.trim() ?? '—',
      siteLocationSubtitle: [site.siteCity, site.siteState]
        .filter(Boolean)
        .join(', '),
    };
  }
  return {
    companyName,
    projectName: `${named.length} projects`,
    siteLocationSubtitle: named.map(site => site.siteName?.trim()).join(' · '),
  };
}

/** Particulars, voucher type and the figures / notes drawn under the particulars. */
function describe(
  entry: IInvoiceLedgerStatementEntryDto,
  isVendor: boolean
): Pick<
  IInvoiceLedgerStatementRow,
  | 'particulars'
  | 'particularsIcon'
  | 'figures'
  | 'allocations'
  | 'notes'
  | 'voucherType'
  | 'voucherTone'
> {
  const { info } = entry;
  switch (entry.kind) {
    case EInvoiceLedgerStatementKind.BILL: {
      const gst = info.gst ?? 0;
      const tax = info.gstType === 'IGST' ? 'IGST' : 'CGST + SGST';
      const rate = gst && info.gstPercentage ? ` ${info.gstPercentage}%` : '';
      return {
        particulars: `${isVendor ? 'Purchase' : 'Sales'}${rate}${gst ? ` · ${tax}` : ''}`,
        particularsIcon: ICONS.COMMON.FILE,
        figures: [
          { label: 'Basic', amount: info.basic ?? 0 },
          ...(gst ? [{ label: `${tax}${rate}`, amount: gst }] : []),
        ],
        allocations: [],
        notes: [
          info.poNumber ? `PO ${info.poNumber}` : '',
          info.isGstHold && gst ? 'GST on hold' : '',
        ].filter(Boolean),
        voucherType: isVendor ? 'Purchase' : 'Sales',
        voucherTone: 'bill',
      };
    }
    case EInvoiceLedgerStatementKind.TDS:
      return {
        particulars: 'TDS deducted',
        particularsIcon: ICONS.PAYMENT.TAX,
        figures: [],
        allocations: [],
        notes: [
          [
            info.tdsPercentage ? `@ ${info.tdsPercentage}%` : '',
            info.basic ? `on basic ${INR.format(info.basic)}` : '',
          ]
            .filter(Boolean)
            .join(' '),
        ].filter(Boolean),
        voucherType: 'TDS',
        voucherTone: 'tds',
      };
    case EInvoiceLedgerStatementKind.GST:
      return {
        particulars: bankLabel(info.bank) || 'Bank',
        particularsIcon: ICONS.EXPENSE.MONEY,
        figures: [],
        allocations: allocationsOf(entry),
        notes: [isVendor ? 'Held GST released' : 'GST received'],
        voucherType: isVendor ? 'GST release' : 'GST receipt',
        voucherTone: 'gst',
      };
    default:
      return {
        particulars: bankLabel(info.bank) || 'Bank',
        particularsIcon: ICONS.BANK.ACCOUNT,
        figures: [],
        allocations: allocationsOf(entry),
        notes: [],
        voucherType: isVendor ? 'Payment' : 'Receipt',
        voucherTone: 'payment',
      };
  }
}

/**
 * Account statement rows, Marg / Tally style. A vendor is a creditor: bills credit the account,
 * payments and TDS debit it, and a balance still owed is Cr. A contractor is a debtor: the other
 * way round, and a balance still owed is Dr. Oldest first, the first page opens with the
 * opening balance and the last one ends with the totals and the closing balance; newest first,
 * the closing comes first and the opening last.
 */
export function buildLedgerStatementRows(
  response: IInvoiceLedgerStatementResponseDto,
  sideConfig: IInvoiceLedgerSideConfig,
  firstIndex: number,
  newestFirst = false
): IInvoiceLedgerStatementRow[] {
  const isVendor = sideConfig.side === EInvoiceLedgerSide.VENDOR;
  const sideOf = (balance: number): string => {
    if (Math.abs(balance) < 0.005) {
      return '';
    }
    return balance > 0 === isVendor ? 'Cr' : 'Dr';
  };
  const summary = (
    id: 'opening' | 'closing',
    date: string | null,
    label: string,
    balance: number,
    debit = 0,
    credit = 0
  ): IInvoiceLedgerStatementRow => ({
    id,
    date,
    partyName: '',
    docWorkspaceContext: null,
    particulars: label,
    particularsIcon:
      id === 'opening' ? ICONS.COMMON.BOOK : ICONS.ACTIONS.CHECK_CIRCLE,
    figures: [],
    allocations: [],
    // The ledger words: what comes in from before the period, and what goes on after it.
    notes: [id === 'opening' ? 'Brought forward' : 'Carried forward'],
    voucherType: '',
    voucherTone: '',
    voucherNo: '',
    debit,
    credit,
    balance: Math.abs(balance),
    balanceSide: sideOf(balance),
    isSummary: true,
    summaryKind: id,
  });

  const rows = response.records.map(
    (entry, index): IInvoiceLedgerStatementRow => ({
      id: `${firstIndex + index}-${entry.kind}-${entry.ref ?? ''}`,
      date: entry.date,
      partyName: entry.party ?? '—',
      docWorkspaceContext: workspaceOf(entry),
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
      summaryKind: '',
    })
  );

  const isFirstPage = firstIndex === 0;
  const isLastPage =
    firstIndex + response.records.length >= response.totalRecords;
  const opening = summary(
    'opening',
    response.from,
    'Opening balance',
    response.opening
  );
  const closing = summary(
    'closing',
    response.to,
    'Total · closing balance',
    response.closing,
    isVendor ? response.totalOut : response.totalIn,
    isVendor ? response.totalIn : response.totalOut
  );
  const [top, bottom] = newestFirst ? [closing, opening] : [opening, closing];
  return [
    ...(isFirstPage ? [top] : []),
    ...rows,
    ...(isLastPage ? [bottom] : []),
  ];
}
