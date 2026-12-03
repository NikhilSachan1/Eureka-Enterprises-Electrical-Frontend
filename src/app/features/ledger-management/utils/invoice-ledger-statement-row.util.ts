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

/**
 * A bill's GST as breakdown lines: IGST whole, or CGST and SGST at half the rate each (SGST takes
 * the odd paisa, as the invoice-wise split does). None when the bill carries no GST.
 */
function gstLines(
  entry: IInvoiceLedgerStatementEntryDto
): IInvoiceLedgerStatementFigure[] {
  const gst = entry.info.gst ?? 0;
  if (!gst) {
    return [];
  }
  const rate = entry.info.gstPercentage ?? 0;
  if (entry.info.gstType === 'IGST') {
    return [
      { label: `IGST${rate ? ` @ ${rate}%` : ''}`, amount: gst, sign: '+' },
    ];
  }
  const half = rate ? ` @ ${rate / 2}%` : '';
  const cgst = Math.round((gst / 2) * 100) / 100;
  return [
    { label: `CGST${half}`, amount: cgst, sign: '+' },
    {
      label: `SGST${half}`,
      amount: Math.round((gst - cgst) * 100) / 100,
      sign: '+',
    },
  ];
}

/** Every PO an entry belongs to: its own for a bill / TDS line, all of a payment's. */
function poNumbersOf(entry: IInvoiceLedgerStatementEntryDto): string[] {
  if (entry.info.poNumbers?.length) {
    return entry.info.poNumbers;
  }
  return entry.info.poNumber ? [entry.info.poNumber] : [];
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
      const basic = info.basic ?? 0;
      const gst = info.gst ?? 0;
      return {
        particulars: isVendor ? 'Purchase bill' : 'Sales bill',
        particularsIcon: ICONS.COMMON.FILE,
        figures: [
          { label: 'Basic value', amount: basic, sign: '' },
          ...gstLines(entry),
          { label: 'Gross bill', amount: basic + gst, sign: '=' },
        ],
        allocations: [],
        notes: info.isGstHold && gst ? ['GST on hold'] : [],
        voucherType: isVendor ? 'Purchase' : 'Sales',
        voucherTone: 'bill',
      };
    }
    case EInvoiceLedgerStatementKind.TDS:
      return {
        particulars: 'TDS deducted',
        particularsIcon: ICONS.PAYMENT.TAX,
        figures: [
          { label: 'On basic value', amount: info.basic ?? 0, sign: '' },
          {
            label: info.tdsPercentage ? `TDS @ ${info.tdsPercentage}%` : 'TDS',
            amount: entry.amountOut,
            sign: '=',
          },
        ],
        allocations: [],
        notes: [],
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
 * way round, and a balance still owed is Dr. Opening and closing are not rows: the account
 * balance strip above the table shows them.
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

  return response.records.map(
    (entry, index): IInvoiceLedgerStatementRow => ({
      id: `${firstIndex + index}-${entry.kind}-${entry.ref ?? ''}`,
      date: entry.date,
      partyName: entry.party ?? '—',
      docWorkspaceContext: workspaceOf(entry),
      poNumbers: poNumbersOf(entry),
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
    })
  );
}
