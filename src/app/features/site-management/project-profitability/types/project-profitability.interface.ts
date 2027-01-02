import { IProjectProfitabilityGetResponseDto } from './project-profitability.dto';

export type IProjectProfitabilityReport = IProjectProfitabilityGetResponseDto;

export type TProfitabilityCashEntry =
  IProjectProfitabilityReport['cashEntries'][number];
export type TProfitabilityPaymentGroup = TProfitabilityCashEntry['kind'];

/** Who the money is with. One row of the ledger, and one tab of the entries. */
export type TProfitabilityParty =
  | 'contractor'
  | 'vendor'
  | 'salary'
  | 'staff'
  | 'gst';
/** Tab of the entries: everyone together, or one of them. */
export type TProfitabilityPaymentFilter = 'all' | TProfitabilityParty;

/** One payment of the project. */
export interface IProfitabilityPayment {
  group: TProfitabilityPaymentGroup;
  /** What it was: "Payment" of a bill, "Advance", "Salary". */
  type: string;
  /** Null when the payment was saved without a date. */
  date: string | null;
  purpose: string;
  partyName: string;
  /** UTR, or the payment mode when there is none. */
  reference: string;
  moneyIn: number;
  moneyOut: number;
}

// ── Page view model ─────────────────────────────────────────────────────────

/** Colour family of a figure, shared by every part of the page. */
export type TProfitabilityTone =
  | 'revenue'
  | 'vendor'
  | 'govt'
  | 'employee'
  | 'fuel'
  | 'expense'
  | 'profit'
  | 'loss'
  | 'tied'
  | 'pending';

/** One line of a small sum. */
export interface IProfitabilityCalcLine {
  /** Sign before the label; empty on the first line. */
  op: '' | '+' | '−' | '=';
  label: string;
  amount: number;
}

/** The top figure as a share of a whole, drawn as a ring. */
export interface IProfitabilityKpiShare {
  value: number;
  label: string;
  /** How much of the ring is filled, 0–100. */
  fill: number;
}

export interface IProfitabilityKpiSide {
  label: string;
  amount: number;
}

/** Signed part of a figure. */
export interface IProfitabilitySplitLine {
  label: string;
  hint: string;
  icon: string;
  amount: number;
}

/** A figure by whose money it is; the groups add up to the total. */
export interface IProfitabilityMoneySplit {
  total: number;
  /** Nothing left to give or to come: the total is the profit. */
  isSettled: boolean;
  groups: {
    title: string;
    tone: TProfitabilityTone;
    lines: IProfitabilitySplitLine[];
  }[];
}

/** One of the three answers on top: the figure, and the sum behind it. */
export interface IProfitabilityKpi {
  key: 'profit' | 'cash' | 'receive';
  label: string;
  icon: string;
  tone: TProfitabilityTone;
  amount: number;
  /** What the figure says, in a few words. */
  hint: string;
  /** Null when there is nothing to compare with. */
  share: IProfitabilityKpiShare | null;
  /** The figure is the first less the second. */
  sides: [IProfitabilityKpiSide, IProfitabilityKpiSide];
  /** Whose money the figure is made of; null when the sides already say it all. */
  split: IProfitabilityMoneySplit | null;
}

/** One figure of the ledger and how it is worked out. */
export interface IProfitabilityLedgerCell {
  amount: number;
  calc: IProfitabilityCalcLine[];
  /** Said in words when a sum does not tell it all. */
  note?: string;
}

/** One party: what its bills say, what moved in the bank, what is still pending. */
export interface IProfitabilityLedgerRow {
  key: TProfitabilityParty;
  label: string;
  hint: string;
  icon: string;
  tone: TProfitabilityTone;
  /** Money coming to us, or going from us. */
  side: 'in' | 'out';
  bill: IProfitabilityLedgerCell;
  bank: IProfitabilityLedgerCell;
  pending: IProfitabilityLedgerCell;
}

export interface IProfitabilityLedger {
  rows: IProfitabilityLedgerRow[];
  /** All the rows going out, added up. */
  out: { bill: number; bank: number; pending: number };
  profit: { label: string; amount: number; tone: TProfitabilityTone };
  cash: { label: string; amount: number; tone: TProfitabilityTone };
}

export interface IProfitabilityView {
  kpis: IProfitabilityKpi[];
  ledger: IProfitabilityLedger;
  payments: IProfitabilityPayment[];
}
