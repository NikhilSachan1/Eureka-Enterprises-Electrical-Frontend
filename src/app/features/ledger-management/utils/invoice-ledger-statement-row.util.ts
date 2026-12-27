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

/**
 * A voucher's transfers, summed per bill and PO (one bill can get two transfers in one voucher),
 * each with the PO it was paid against.
 */
function allocationsOf(
  entry: IInvoiceLedgerStatementEntryDto
): IInvoiceLedgerStatementFigure[] {
  const totals = new Map<string, IInvoiceLedgerStatementFigure>();
  for (const part of entry.info.against ?? []) {
    const label = part.ref ?? 'On account';
    const key = `${label}|${part.po ?? ''}`;
    const line = totals.get(key) ?? { label, amount: 0, po: part.po ?? null };
    line.amount += part.amount;
    totals.set(key, line);
  }
  return [...totals.values()];
}

/**
 * Client and project, as on the invoice-wise table: one for a bill, one per project
 * (each with its own client) for a payment that paid bills of several projects.
 */
function workspacesOf(
  entry: IInvoiceLedgerStatementEntryDto
): IDocWorkspaceContextView[] {
  const sites: IStatementSite[] = entry.info.sites?.length
    ? entry.info.sites
    : [entry.info];
  const seen = new Set<string>();
  return sites.flatMap(site => {
    const projectName = site.siteName?.trim();
    if (!projectName || seen.has(projectName)) {
      return [];
    }
    seen.add(projectName);
    return [
      {
        companyName: site.companyName ?? '—',
        projectName,
        siteLocationSubtitle: [site.siteCity, site.siteState]
          .filter(Boolean)
          .join(', '),
      },
    ];
  });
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

/** Invoice number for a bill, UTR for a payment. */
function voucherNoOf(entry: IInvoiceLedgerStatementEntryDto): string {
  const ref = entry.ref ?? '—';
  switch (entry.kind) {
    case EInvoiceLedgerStatementKind.PAYMENT:
    case EInvoiceLedgerStatementKind.GST:
    case EInvoiceLedgerStatementKind.REFUND:
      return `UTR ${ref}`;
    case EInvoiceLedgerStatementKind.LOSS:
      return `Advance ${ref}`;
    default:
      return ref;
  }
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
      const tds = info.tds ?? 0;
      const gross = Math.round((basic + gst) * 100) / 100;
      // No TDS journal: TDS runs through the TDS Bank Account (26AS / 26Q), so the bill counts
      // at its net value.
      const tdsLines: IInvoiceLedgerStatementFigure[] = tds
        ? [
            { label: 'Gross bill', amount: gross, sign: '=' },
            {
              label: `TDS${info.tdsPercentage ? ` @ ${info.tdsPercentage}%` : ''} (TDS Bank Account)`,
              amount: tds,
              sign: '−',
            },
            {
              label: 'Net bill',
              amount: Math.round((gross - tds) * 100) / 100,
              sign: '=',
            },
          ]
        : [{ label: 'Gross bill', amount: gross, sign: '=' }];
      return {
        particulars: isVendor ? 'Purchase bill' : 'Sales bill',
        particularsIcon: ICONS.COMMON.FILE,
        figures: [
          { label: 'Basic value', amount: basic, sign: '' },
          ...gstLines(entry),
          ...tdsLines,
        ],
        allocations: [],
        notes: info.isGstHold && gst ? ['GST on hold'] : [],
        voucherType: isVendor ? 'Purchase' : 'Sales',
        voucherTone: 'bill',
      };
    }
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
    case EInvoiceLedgerStatementKind.REFUND:
      return {
        particulars: bankLabel(info.bank) || 'Bank',
        particularsIcon: ICONS.BANK.ACCOUNT,
        figures: [],
        allocations: allocationsOf(entry),
        notes: ['Advance refunded by the vendor'],
        voucherType: 'Refund receipt',
        voucherTone: 'payment',
      };
    case EInvoiceLedgerStatementKind.LOSS:
      return {
        particulars: 'Advance loss (not recovered)',
        particularsIcon: ICONS.COMMON.ERASER,
        figures: [],
        allocations: allocationsOf(entry),
        notes: ['Advance balance that will not come back'],
        voucherType: 'Loss journal',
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
 * payments debit it, and a balance still owed is Cr. A contractor is a debtor: the other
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
      workspaces: workspacesOf(entry),
      // A bill's PO; a one-bill payment takes its bill's (several are shown per bill).
      poNumber:
        entry.info.poNumber ??
        (entry.info.against?.length === 1
          ? (entry.info.against[0].po ?? null)
          : null),
      ...describe(entry, isVendor),
      voucherNo: voucherNoOf(entry),
      debit: isVendor ? entry.amountOut : entry.amountIn,
      credit: isVendor ? entry.amountIn : entry.amountOut,
      balance: Math.abs(entry.balance),
      balanceSide: sideOf(entry.balance),
    })
  );
}
