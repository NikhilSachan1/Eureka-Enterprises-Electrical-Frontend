import { IInvoiceLedgerGetResponseDto } from './invoice-ledger.dto';
import {
  EInvoiceLedgerQuarter,
  EInvoiceLedgerSide,
} from './invoice-ledger.enum';
import type { IDocWorkspaceContextView } from '@features/site-management/doc-management/shared/types/doc-workspace-context.interface';
import type { IChartsConfig } from '@shared/types';

/** Wording and filter shape for one ledger side. */
export interface IInvoiceLedgerSideConfig {
  side: EInvoiceLedgerSide;
  title: string;
  subtitle: string;
  partyLabel: string;
  /** Contractor money is received from the client; vendor money is paid out by us. */
  paidLabel: string;
  /** Needed to see and use "Export PDF" on this side. */
  exportPermission: string;
  /** Advances are settled only against purchase (vendor) invoices. */
  showAdvance: boolean;
}

/** Search filter form fields (the table global search arrives as `search`). */
export interface IInvoiceLedgerSearchFilterFormDto {
  companyName?: string[];
  projectName?: string[];
  partyName?: string[];
  financialYear?: string;
  quarter?: EInvoiceLedgerQuarter[];
  paymentStatus?: string[];
  dateRange?: Date[];
  globalSearch?: string;
}

/** One transfer that paid an invoice, listed in the row's "Payment dates" cell. */
export interface IInvoiceLedgerPaymentRow extends Record<string, unknown> {
  id: string;
  date: string;
  amount: number;
}

export interface IInvoiceLedgerTableRow extends Record<string, unknown> {
  id: string;
  partyName: string;
  /** Client and project, shown by the shared workspace-context cell. */
  docWorkspaceContext: IDocWorkspaceContextView;
  invoiceNumber: string;
  invoiceDate: string | null;
  /** "FY 2025-26 · Q3". */
  periodLabel: string;
  /** A bill dated outside the chosen period, listed for its payment in it ("Earlier bill"). */
  periodTag: IInvoiceLedgerRowTag | null;
  /** The PO this invoice was raised against. */
  poNumber: string;
  taxableAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  gstAmount: number;
  /** Shown in brackets under the total GST: rate and whether it is held, e.g. "18% · Held". */
  gstAmountNote: string;
  grossAmount: number;
  tdsAmount: number;
  /** TDS rate, e.g. "2%". */
  tdsAmountNote: string;
  advanceAdjusted: number;
  paidAmount: number;
  /** Share of the net payable received / paid and how many transfers, e.g. "50.8% received · 2 transfers". */
  paidAmountNote: string;
  outstandingAmount: number;
  /** Outstanding as a share of the gross and of the taxable amount, e.g. "49% of gross · 58% of taxable due". */
  outstandingAmountNote: string;
  /** "Cleared later": still due at the period end, fully paid since. */
  outstandingAmountTag: IInvoiceLedgerRowTag | null;
  paymentStatusLabel: string;
  payments: IInvoiceLedgerPaymentRow[];
}

/**
 * The part of a ledger response the summary is built from (everything but the page rows).
 * `balance` is only set when the listed invoices are the whole account for the filters — not
 * while a payment status or search filter narrows them — since only then can the outstanding be
 * bridged to the closing balance.
 */
export type IInvoiceLedgerSummarySource = Pick<
  IInvoiceLedgerGetResponseDto,
  'totals' | 'insights' | 'totalRecords' | 'balance'
>;

/** One slice of "where the money stands" (the ring). */
export interface IInvoiceLedgerMoneySlice {
  key: string;
  label: string;
  amount: number;
  /** Share of the gross bill, 0–100. */
  percent: number;
  color: string;
}

/** One line of the bill-to-outstanding statement beside the ring. */
export interface IInvoiceLedgerStatementLine {
  key: string;
  label: string;
  amount: number;
  /** How the line combines with the one above: added, deducted, or a running total. */
  sign: '+' | '−' | '=' | '';
  isTotal: boolean;
  /** Ring colour when the line is a ring segment; text colour of a total. */
  color?: string;
  /** Share of the gross bill, shown for ring segments. */
  percent?: number;
  hint?: string;
  /** `part`: one piece of a group (CGST / SGST / IGST); `groupTotal`: that group's total (Total GST). */
  variant?: 'part' | 'groupTotal';
}

/** One age band of the outstanding. */
export interface IInvoiceLedgerAgeingBand {
  key: string;
  label: string;
  count: number;
  amount: number;
  /** Share of the outstanding, 0–100. */
  percent: number;
  color: string;
}

/** Invoices in one payment status. */
export interface IInvoiceLedgerStatusCount {
  /** Label the shared status tag colours by (Paid / Partial / Unpaid). */
  label: string;
  count: number;
  /** Share of all invoices, 0–100. */
  percent: number;
  gross: number;
  outstanding: number;
  color: string;
  /** Light background of the status box. */
  tint: string;
}

/** One row of "most outstanding": a contractor / vendor and how much they still owe / are owed. */
export interface IInvoiceLedgerPartyBar {
  name: string;
  outstanding: number;
  invoiceCount: number;
  /** Bar length relative to the largest row, 0–100. */
  widthPercent: number;
}

/** Everything the summary above the ledger table draws. Covers every matching invoice. */
export interface IInvoiceLedgerSummaryView {
  outstandingCompact: string;
  /** Share of the net payable already settled, 0–100. */
  settledPercent: number;
  ringChart: IChartsConfig | null;
  /** Basic + GST = gross − TDS − GST held = net payable − received − advance = outstanding. */
  statement: IInvoiceLedgerStatementLine[];
  ageing: IInvoiceLedgerAgeingBand[];
  /** The ageing bar read out for screen readers. */
  ageingSummary: string;
  outstandingInvoiceCount: number;
  oldestOutstandingDays: number | null;
  statusMix: IInvoiceLedgerStatusCount[];
  /** Every invoice the filters match. */
  invoiceCount: number;
  /** The status bar read out for screen readers. */
  statusBandLabel: string;
  trendChart: IChartsConfig | null;
  parties: IInvoiceLedgerPartyBar[];
  partyHeading: string;
}

/** One figure of the account strip above the ledger: opening, billed, paid, closing. */
export interface IInvoiceLedgerBalanceFigure {
  label: string;
  value: number;
  /** e.g. "as on 1 Apr 2026" */
  hint: string;
  sign: '' | '+' | '−' | '=';
  tone: 'neutral' | 'billed' | 'paid' | 'closing';
}

/** The account strip above the ledger table. */
export interface IInvoiceLedgerBalanceView {
  periodLabel: string;
  figures: IInvoiceLedgerBalanceFigure[];
  /** What a positive / negative closing means for this side, e.g. "Payable to vendors". */
  closingMeaning: string;
}

/** One row of the account statement table (Marg / Tally style). */
export interface IInvoiceLedgerStatementRow extends Record<string, unknown> {
  id: string;
  date: string | null;
  partyName: string;
  /**
   * Client and project, each shown by the shared workspace-context cell, one under the other: a
   * payment can pay bills of several projects (and clients).
   */
  workspaces: IDocWorkspaceContextView[];
  /** The other side of the entry, e.g. "Purchase 18% IGST", "TDS deducted", "RBL Bank". */
  particulars: string;
  particularsIcon: string;
  /** Bill: basic and GST, each as an amount chip. */
  figures: IInvoiceLedgerStatementFigure[];
  /** A bill's or TDS line's PO, shown under the particulars (a payment shows one per bill). */
  poNumber: string | null;
  /** Payment / GST voucher: the bills (or advance) each part of it went to. */
  allocations: IInvoiceLedgerStatementFigure[];
  /** Small print, e.g. GST on hold. */
  notes: string[];
  voucherType: string;
  /** Badge colour of the voucher type. */
  voucherTone: 'bill' | 'payment' | 'gst' | '';
  voucherNo: string;
  debit: number;
  credit: number;
  balance: number;
  /** "Dr" or "Cr", from the side and the sign of the balance; empty at zero. */
  balanceSide: string;
}

/** One labelled amount on an account statement line (a bill's basic / GST, a payment's bill). */
export interface IInvoiceLedgerStatementFigure {
  label: string;
  amount: number;
  /** A payment's part: the PO it was paid against. */
  po?: string | null;
  /**
   * How the line adds up in a breakdown: added (+), taken off (−) or the total (=); none for the
   * first line.
   */
  sign?: '' | '+' | '−' | '=';
}

/** A small labelled tag on an invoice-wise row, with its meaning on hover. */
export interface IInvoiceLedgerRowTag {
  label: string;
  hint: string;
  icon: string;
  tone: 'info' | 'success';
}
