import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { EDocStatusTone } from './project-document-status.enum';
import { IPoBreakdownRecord } from './po-breakdown.interface';

/** Minimal project shape required by document-status UI. */
export interface IProjectDocumentStatusTarget {
  id: string;
  projectName: string;
  projectStatus: string;
  projectLocation: string | null;
  stakeholders: {
    company?: { name: string } | null;
    siteContractors?: readonly unknown[] | null;
    vendors?: readonly unknown[] | null;
  };
}

export interface IProjectDocumentStatus {
  missingDocsCount: number;
  toBeInvoicedAmount: number;
  pendingApprovalsCount: number;
}

export interface IProjectPoBreakdownContextSnapshot {
  records: IPoBreakdownRecord[];
  totalRecords: number;
  summary: IProjectDocumentStatus;
}

export interface IProjectPoBreakdownSnapshot {
  sales: IProjectPoBreakdownContextSnapshot;
  purchase: IProjectPoBreakdownContextSnapshot;
}

export interface IProjectDocumentBreakdownCell {
  loading: boolean;
  error: boolean;
  sales: IProjectDocumentStatus;
  purchase: IProjectDocumentStatus;
  snapshot: IProjectPoBreakdownSnapshot | null;
}

export const EMPTY_PROJECT_DOCUMENT_STATUS: IProjectDocumentStatus = {
  missingDocsCount: 0,
  toBeInvoicedAmount: 0,
  pendingApprovalsCount: 0,
};

export const EMPTY_PROJECT_PO_BREAKDOWN_CONTEXT: IProjectPoBreakdownContextSnapshot =
  {
    records: [],
    totalRecords: 0,
    summary: EMPTY_PROJECT_DOCUMENT_STATUS,
  };

/** Which sides the document status shows. */
export type TDocStatusLayoutMode =
  | 'both'
  | 'contractor'
  | 'vendor'
  | 'single'
  | 'none';

export type TDocStatusSideKey = 'contractor' | 'vendor' | 'single';

/** One side (contractor / vendor), or the only side, with the status it is drawn from. */
export interface IDocStatusSideSource {
  key: TDocStatusSideKey;
  label: string | null;
  status: IProjectDocumentStatus;
  context: 'sales' | 'purchase' | false;
}

/**
 * A side as a small round mark: its initial, a ring in the colour of its worst open item, and a
 * corner badge — the missing count, a clock for pending approvals, ₹ for money open, or a tick.
 */
export interface IDocStatusSide {
  key: TDocStatusSideKey;
  label: string | null;
  /** C / V; null draws a document icon instead. */
  mark: string | null;
  tone: EDocStatusTone;
  badgeText: string | null;
  badgeIcon: string | null;
  title: string;
}

/** One line of text beside the marks: "3 docs missing", "₹4.2L to invoice". */
export interface IDocStatusLine {
  key: string;
  text: string;
  tone: EDocStatusTone;
}

/** One side's card in the Overview tab: its counts, and the side its dialog opens on. */
export interface IDocStatusSideCard {
  context: EDocContext;
  title: string;
  icon: string;
  tone: 'contractor' | 'vendor';
  poCount: number | null;
  status: IProjectDocumentStatus;
  amountLabel: string;
  allClear: boolean;
}
