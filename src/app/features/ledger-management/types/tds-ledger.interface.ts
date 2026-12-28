import type { IDocWorkspaceContextView } from '@features/site-management/doc-management/shared/types/doc-workspace-context.interface';
import {
  EInvoiceLedgerQuarter,
  EInvoiceLedgerSide,
} from './invoice-ledger.enum';
import { IInvoiceLedgerSideConfig } from './invoice-ledger.interface';
import { ETdsLedgerStatus } from './tds-ledger.enum';

/** Wording of one TDS ledger tab: contractor (26AS) or vendor (challan + 26Q). */
export interface ITdsLedgerSideConfig {
  side: EInvoiceLedgerSide;
  /** The party ledger of the same side, for the shared filter fields (party dropdown, labels). */
  ledgerSide: IInvoiceLedgerSideConfig;
  partyLabel: string;
  /** "26AS" for contractor TDS, "26Q" for vendor TDS. */
  verifyForm: string;
  /** Vendor TDS is deposited by challan; contractor TDS is deposited by the client. */
  hasChallan: boolean;
  /** Under the totals: what "pending" means on this side. */
  pendingHint: string;
}

/** Search filter form fields (the table global search arrives as `search`). */
export interface ITdsLedgerSearchFilterFormDto {
  companyName?: string[];
  projectName?: string[];
  partyName?: string[];
  quarter?: EInvoiceLedgerQuarter[];
  tdsStatus?: ETdsLedgerStatus[];
  dateRange?: Date[];
  globalSearch?: string;
}

/** One row of the TDS ledger table. */
export interface ITdsLedgerTableRow extends Record<string, unknown> {
  id: string;
  partyName: string;
  docWorkspaceContext: IDocWorkspaceContextView;
  invoiceNumber: string;
  invoiceDate: string | null;
  taxableAmount: number;
  tdsAmount: number;
  /** TDS rate, e.g. "2%". */
  tdsAmountNote: string;
  depositedOn: string | null;
  challanUtr: string | null;
  verifiedAt: string | null;
  statusLabel: string;
}

/** One figure of the totals strip above the table. */
export interface ITdsLedgerTotalFigure {
  label: string;
  value: number;
  hint: string;
  tone: 'total' | 'deposited' | 'verified' | 'pending';
}
