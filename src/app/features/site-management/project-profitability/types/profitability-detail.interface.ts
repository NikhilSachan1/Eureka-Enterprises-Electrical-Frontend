import {
  IProfitabilityCalcLine,
  TProfitabilityPaymentFilter,
  TProfitabilityTone,
} from './project-profitability.interface';

/** Tab of the entries, and the ledger behind it in words. */
export interface IProfitabilityEntryTab {
  key: TProfitabilityPaymentFilter;
  label: string;
  icon: string;
  tone: TProfitabilityTone;
  title: string;
  subtitle: string;
}

/** Amount column of the ledger; the kind decides its colour. */
export interface IProfitabilityEntryColumn {
  key: string;
  label: string;
  kind: 'plain' | 'in' | 'out' | 'balance';
}

export interface IProfitabilityEntryRow {
  key: string;
  /** Null when the entry has no single date, such as spending by category. */
  date: string | null;
  title: string;
  subtitle: string;
  icon: string;
  tone: TProfitabilityTone;
  /** What the entry is: "Invoice", "Advance", "Salary". */
  type: string;
  tags: string[];
  reference: string;
  /** By column key; zero is left blank, as in a printed ledger. */
  amounts: Record<string, number>;
  /** Small words under an amount, by column key. */
  notes: Record<string, string>;
}

export interface IProfitabilityEntryTable {
  columns: IProfitabilityEntryColumn[];
  referenceLabel: string;
  rows: IProfitabilityEntryRow[];
  totals: Record<string, number>;
  /** From the closing balance to the pending figure of the page, when the two differ. */
  closing: IProfitabilityCalcLine[];
}
