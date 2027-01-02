import type { IDocAmountSegment } from '@features/site-management/doc-management/shared/types/doc-amount.interface';
import type { IDocWorkspaceContextView } from '@features/site-management/doc-management/shared/types/doc-workspace-context.interface';
import type { IDocReferenceHierarchyNode } from '@features/site-management/doc-management/shared/types/doc-reference.interface';
import type { IInvoicePaymentSummary } from '@features/site-management/doc-management/sub-features/invoice-management/types/invoice.interface';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import type {
  IPoBreakdownInvoiceGst,
  IPoBreakdownInvoiceTds,
  IPoBreakdownPendingLoss,
} from '@features/site-management/project-management/types/po-breakdown.interface';
import { EPrimeNGSeverity, IOptionDropdown } from '@shared/types';
import { EBillStage, EBillStageGroup } from './bill.enum';

/** Title and text of the full-page loader. */
export interface IBillLoader {
  title: string;
  message: string;
}

export interface IBillAdvanceMoney {
  /** Paid / received and not used yet: what can be settled now. */
  settleable: number;
  /** Still to be paid / received. */
  toMove: number;
  /** Refunded, lost (vendor) or retained (contractor). */
  recovered: number;
  /** What can still be refunded or written off: `settleable` less a loss waiting for approval. */
  closable: number;
}

/** What an advance row needs for its money cell and its next step. */
export interface IBillAdvance extends IBillAdvanceMoney {
  id: string;
  advanceNumber: string | null;
  amount: number;
  paidAmount: number;
  settledAmount: number;
  pendingLoss: IPoBreakdownPendingLoss | null;
  /** Approved with something left to settle. */
  isOpen: boolean;
  /** Vendor: its payment is booked and waits for the bank transfer. */
  isBooked: boolean;
  /** The same PO's invoices; the ones that cannot be settled are disabled with the reason. */
  invoiceOptions: IOptionDropdown[];
  hasInvoiceToSettle: boolean;
  /** Invoice pending: the JMC whose invoice is next (null: none is ready). */
  invoiceJmcId: string | null;
  amountSegments: IDocAmountSegment[];
}

/**
 * One row of the bills list: a JMC with its PO, report, invoice and payments, a PO with no JMC
 * yet, or an advance of the PO.
 */
export interface IBillRow extends Record<string, unknown> {
  /** JMC id; the PO id for a PO with no JMC; the advance id for an advance. */
  id: string;
  side: EDocContext;
  poId: string;
  poNumber: string;
  partyName: string | null;
  /** The PO's project (shown when the list covers every project). */
  projectId: string | null;
  projectName: string | null;
  /** The project's status code, for the PO detail's header. */
  projectStatus: string | null;
  jmcId: string | null;
  /** `undefined` when the PO has no JMC; `null` for a "No JMC" entry. */
  jmcNumber: string | null | undefined;
  reportId: string | null;
  reportNumber: string | null;
  invoiceId: string | null;
  /** Saved as "No invoice": this JMC has no invoice (and so no payment). */
  isNoInvoice: boolean;
  invoiceNumber: string | null;
  invoiceStatus: string | null;
  invoiceTotal: number | null;
  paidTotal: number | null;
  /** Still to receive / pay on the invoice. */
  balance: number | null;
  /** Purchase: part of the balance not booked yet. */
  toBook: number;
  /** Purchase: booked but no bank transfer yet. */
  awaitingTransfer: number;
  /** The invoice's GST / TDS register state (null: no invoice or no tax entry yet). */
  gst: IPoBreakdownInvoiceGst | null;
  tds: IPoBreakdownInvoiceTds | null;
  /** The report is missing (no report and no "No report" marker): its add button shows. */
  canAddReport: boolean;
  /** Set on an advance row only. */
  advance: IBillAdvance | null;
  /** Invoice row: the PO's advances that can be settled against it now. */
  settleAdvanceIds: string[];
  /** Invoice row: advance of its PO to settle before any payment (0: none). */
  advanceToSettleFirst: number;
  stage: EBillStage;
  stageGroup: EBillStageGroup;
  stageLabel: string;
  stageSeverity: EPrimeNGSeverity;
  /** A line under the next step (e.g. the PO value still to invoice). */
  stageHint: string | null;
  documentReferenceHierarchy: IDocReferenceHierarchyNode | null;
  /** Project, client company and party: the overview column of the list across every project. */
  docWorkspaceContext: IDocWorkspaceContextView;
  /** The PO's taxable, GST and total, as the PO list shows them. */
  poAmountSegments: IDocAmountSegment[];
  /** The invoice's taxable, TDS, GST and total, as the invoice list shows them. */
  invoiceAmountSegments: IDocAmountSegment[];
  /** The invoice's payment summary (null: no invoice yet, or "No invoice"). */
  paymentSummary: IInvoicePaymentSummary | null;
  /** Lower-case document numbers and party, for the search box. */
  searchText: string;
}

export interface IBillStageMeta {
  salesLabel: string;
  purchaseLabel: string;
  group: EBillStageGroup;
  severity: EPrimeNGSeverity;
}

export interface IBillTotals {
  bills: number;
  byGroup: Record<EBillStageGroup, number>;
  invoiced: number;
  paid: number;
  balance: number;
}
