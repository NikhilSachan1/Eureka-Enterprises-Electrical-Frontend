import { IProjectProfitabilityGetResponseDto } from './project-profitability.dto';

export type IProjectProfitabilityReport = IProjectProfitabilityGetResponseDto;

export type ProfitabilityBreakdownType =
  | 'sales-invoices'
  | 'vendor-invoices'
  | 'employee-cost'
  | 'regular-expense-detail'
  | 'fuel-employee';

// ── Page view model ─────────────────────────────────────────────────────────

/** Colour family of a figure, shared by the page and the breakdown. */
export type TProfitabilityTone =
  | 'revenue'
  | 'vendor'
  | 'govt'
  | 'employee'
  | 'fuel'
  | 'expense'
  | 'profit'
  | 'loss'
  | 'tied';

export interface IProfitabilityStatementLine {
  key: string;
  kind: 'revenue' | 'cost' | 'subtotal' | 'total';
  /** Sign shown before the label. */
  op: '+' | '−' | '=';
  label: string;
  icon: string;
  tone: TProfitabilityTone;
  /** How the figure is worked out, in one sentence. */
  hint: string;
  amount: number;
  /** Share of money in, for cost lines. */
  share?: number;
  /** Margin on money in, for the net line. */
  margin?: number;
  detail?: { type: ProfitabilityBreakdownType; title: string };
  /** Step-by-step working behind the figure: what is counted, left out or for reference. */
  working?: IProfitabilityWorkingGroup[];
  /** On top of the working: the starting amount split into counted / left out. */
  split?: IProfitabilityWorkingSplit;
}

export interface IProfitabilityWorkingSegment {
  label: string;
  amount: number;
  status: TProfitabilityWorkingStatus;
  note: string;
}

export interface IProfitabilityWorkingSplit {
  label: string;
  amount: number;
  segments: IProfitabilityWorkingSegment[];
}

/** in: counted in this line · out: left out of it · info: for reference only. */
export type TProfitabilityWorkingStatus = 'in' | 'out' | 'info';

export interface IProfitabilityWorkingRow {
  label: string;
  amount: number;
  op: '+' | '−' | '=' | '';
  status: TProfitabilityWorkingStatus;
  note?: string;
  /** Part of the row above (shown indented). */
  sub?: boolean;
  /** Highlighted part of the note (something left out). */
  alert?: string;
}

export type TProfitabilitySalesInvoice =
  IProjectProfitabilityReport['metaSummary']['salesSummary']['salesInvoiceSummary']['invoiceSummary'][number];

export type TProfitabilityVendorInvoice =
  IProjectProfitabilityReport['metaSummary']['purchaseSummary']['vendorInvoiceSummary']['invoiceSummary'][number];

/** Vendor invoices added up per vendor, for the purchases working. */
export interface IProfitabilityVendorTotal {
  name: string;
  taxable: number;
  gst: number;
  count: number;
  freelancer: boolean;
}

export interface IProfitabilityWorkingGroup {
  /** steps: a calculation · list: items with bars (by vendor, by employee…). */
  kind: 'steps' | 'list';
  title?: string;
  rows: IProfitabilityWorkingRow[];
}

export interface IProfitabilityCostShare {
  key: string;
  label: string;
  color: string;
  amount: number;
  /** Width in the split bar. */
  percent: number;
}

export interface IProfitabilityCashStep {
  label: string;
  hint?: string;
  amount: number;
  sign?: 'minus' | 'equals';
}

export interface IProfitabilityCashFlow {
  side: 'in' | 'out' | 'staff';
  /** Card colour and icon. */
  tone: TProfitabilityTone;
  icon: string;
  title: string;
  subtitle: string;
  /** Received / paid so far, for the ring. */
  settled: number;
  settledLabel: string;
  steps: IProfitabilityCashStep[];
  outstandingLabel: string;
  outstanding: number;
  /** Settled share of what moves through the bank. */
  progress: number;
  note: { amount: number; text: string } | null;
}

export interface IProfitabilityBillingLine {
  key: string;
  label: string;
  poLabel: string;
  poValue: number;
  invoiced: number;
  remainingLabel: string;
  remaining: number;
  percent: number;
}

/** Vendor invoices reconciled to bank payments, step by step. */
export interface IProfitabilityVendorBank {
  steps: IProfitabilityCashStep[];
  paidByBank: number;
  paymentCount: number;
  /** Bank payments not tied to these invoices or advances (shown when not zero). */
  gap: number;
}

export type IProfitabilitySummary =
  IProjectProfitabilityReport['profitabilitySummary'];

export interface IProfitabilityCashPosition {
  label: string;
  amount: number;
  tone: TProfitabilityTone;
  hint: string;
  /** What went out and came in, line by line. */
  steps: IProfitabilityCashStep[];
}

/** The client's figure: as if every bill, TDS and GST due were already settled. */
export interface IProfitabilityDuesPosition {
  amount: number;
  tone: TProfitabilityTone;
  hint: string;
}

export interface IProfitabilityView {
  /** Profit on invoices is negative: the only real loss. */
  isLoss: boolean;
  /** Our money in the project today, or a surplus when more came in than went out. */
  cash: IProfitabilityCashPosition;
  /** Position after all dues: the statement's last line. */
  dues: IProfitabilityDuesPosition;
  profit: IProfitabilitySummary;
  statement: IProfitabilityStatementLine[];
  costShares: IProfitabilityCostShare[];
  /** GST return position (information). */
  gst: IProfitabilitySummary['gst'];
  /** Vendor bills vs what left the bank (information). */
  vendorBank: IProfitabilityVendorBank;
  receivable: IProfitabilityCashFlow;
  payable: IProfitabilityCashFlow;
  /** Money given to site staff for expenses / fuel, spent, and still with them (given is in cost). */
  staffFlow: IProfitabilityCashFlow;
  billing: IProfitabilityBillingLine[];
}
