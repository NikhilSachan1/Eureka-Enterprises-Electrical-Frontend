import type { IDocAmountSegment } from '@features/site-management/doc-management/shared/types/doc-amount.interface';
import { EDocAmountTone } from '@features/site-management/doc-management/shared/types/doc-amount.types';
import { DocReferenceHierarchy } from '@features/site-management/doc-management/shared/utils/doc-reference-hierarchy.builder';
import { buildInvoiceTaxGstAmountSegments } from '@features/site-management/doc-management/sub-features/invoice-management/utils/invoice-table-row.util';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import type {
  IPoBreakdownInvoice,
  IPoBreakdownJmc,
  IPoBreakdownRecord,
} from '@features/site-management/project-management/types/po-breakdown.interface';
import type { IProjectDocumentStatusTarget } from '@features/site-management/project-management/types/project-document-status.interface';
import { APP_CONFIG } from '@core/config';
import { EDataType } from '@shared/types';
import { getMappedValueFromArrayOfObjects } from '@shared/utility';
import {
  BILL_AMOUNT_TOLERANCE,
  BILL_EMPTY_AMOUNT_SEGMENTS,
  BILL_PO_LEFT_HINT,
  BILL_STAGE_META,
} from '../constants/bill.constants';
import { EBillStage, EBillStageGroup } from '../types/bill.enum';
import { IBillRow, IBillTotals } from '../types/bill.interface';

const isStatus = (status: string | null | undefined, value: string): boolean =>
  (status ?? '').trim().toUpperCase() === value;

const isRejected = (status: string | null | undefined): boolean =>
  isStatus(status, 'REJECTED');

const isApproved = (status: string | null | undefined): boolean =>
  isStatus(status, 'APPROVED');

const isDue = (amount: number): boolean => amount > BILL_AMOUNT_TOLERANCE;

interface IInvoiceMoney {
  total: number;
  paid: number;
  balance: number;
  toBook: number;
  awaitingTransfer: number;
}

function invoiceMoney(
  invoice: IPoBreakdownInvoice | null,
  side: EDocContext
): IInvoiceMoney | null {
  if (!invoice) {
    return null;
  }

  const balance = Math.max(invoice.remaining, 0);
  // Vendor: a booking waits for its bank transfer; only the rest still has to be booked.
  const awaitingTransfer =
    side === EDocContext.PURCHASE
      ? invoice.bookPayments
          .filter(booking => !booking.hasTransfer)
          .reduce((sum, booking) => sum + booking.paymentTotalAmount, 0)
      : 0;

  return {
    total: invoice.totalAmount,
    paid: invoice.paidTotal,
    balance,
    toBook: Math.max(balance - awaitingTransfer, 0),
    awaitingTransfer,
  };
}

/**
 * A "No invoice / bill later" marker: an invoice row with no number. (`hasInvoice` only says
 * a numbered invoice exists; a JMC with no invoice row yet still needs one.)
 */
function isNoInvoice(jmc: IPoBreakdownJmc): boolean {
  return jmc.invoice !== null && !jmc.invoice.invoiceNumber;
}

function resolveJmcStage(
  jmc: IPoBreakdownJmc,
  side: EDocContext,
  money: IInvoiceMoney | null
): EBillStage {
  if (isRejected(jmc.status)) {
    return EBillStage.JMC_REJECTED;
  }

  const { invoice, report } = jmc;
  // No invoice (and so no payment): only the report can still be due.
  if (isNoInvoice(jmc)) {
    if (!report) {
      return EBillStage.ADD_REPORT;
    }
    return isRejected(report.status)
      ? EBillStage.REPORT_REJECTED
      : EBillStage.NO_INVOICE;
  }

  if (!invoice || !money) {
    if (report && isRejected(report.status)) {
      return EBillStage.REPORT_REJECTED;
    }
    // A purchase invoice needs its report (or a "No report" marker) first; optional on sales.
    if (side === EDocContext.PURCHASE && !report) {
      return EBillStage.ADD_REPORT;
    }
    return EBillStage.ADD_INVOICE;
  }

  if (isRejected(invoice.status)) {
    return EBillStage.INVOICE_REJECTED;
  }
  if (!isApproved(invoice.status)) {
    return EBillStage.INVOICE_APPROVAL;
  }

  const stillToSettle =
    side === EDocContext.PURCHASE ? money.toBook : money.balance;
  if (isDue(stillToSettle)) {
    return isDue(money.paid) ? EBillStage.PART_PAID : EBillStage.PAYMENT_DUE;
  }
  if (isDue(money.awaitingTransfer)) {
    return EBillStage.TRANSFER_DUE;
  }
  return EBillStage.SETTLED;
}

function stageFields(
  stage: EBillStage,
  side: EDocContext
): Pick<
  IBillRow,
  'stage' | 'stageGroup' | 'stageLabel' | 'stageSeverity' | 'stageHint'
> {
  const meta = BILL_STAGE_META[stage];
  return {
    stage,
    stageGroup: meta.group,
    stageLabel:
      side === EDocContext.PURCHASE ? meta.purchaseLabel : meta.salesLabel,
    stageSeverity: meta.severity,
    stageHint: null,
  };
}

const percentSuffix = (percentage: number | null): string | undefined =>
  percentage === null ? undefined : `(${percentage}%)`;

/** Taxable, GST and total of the PO: the same lines as the PO list. */
function poAmountSegments(po: IPoBreakdownRecord): IDocAmountSegment[] {
  return [
    {
      dataType: EDataType.CURRENCY,
      label: 'Taxable',
      value: po.taxableAmount,
      tone: EDocAmountTone.TAXABLE,
    },
    {
      dataType: EDataType.CURRENCY,
      label: 'GST',
      value: po.gstAmount,
      tone: EDocAmountTone.GST,
      suffix: percentSuffix(po.gstPercentage),
    },
    {
      dataType: EDataType.CURRENCY,
      label: 'Total',
      value: po.totalAmount,
      tone: EDocAmountTone.TOTAL,
    },
  ];
}

/** Taxable, TDS, GST (with its hold) and total of the invoice: the same lines as the invoice list. */
function invoiceAmountSegments(
  invoice: IPoBreakdownInvoice | null,
  side: EDocContext
): IDocAmountSegment[] {
  if (!invoice) {
    return BILL_EMPTY_AMOUNT_SEGMENTS;
  }
  return buildInvoiceTaxGstAmountSegments({
    invoiceNumber: invoice.invoiceNumber,
    taxableAmount: String(invoice.taxableAmount),
    tdsAmount: String(invoice.tdsAmount),
    tdsPercentage: invoice.tdsPercentage ?? '',
    gstAmount: String(invoice.gstAmount),
    gstPercentage: invoice.gstPercentage ?? '',
    totalAmount: String(invoice.totalAmount),
    isGstHold: invoice.isGstHold,
    gstStatus: invoice.gst,
    isSales: side === EDocContext.SALES,
  });
}

function buildSearchText(parts: (string | null | undefined)[]): string {
  return parts
    .filter((part): part is string => !!part)
    .join(' ')
    .toLowerCase();
}

/** The row's document chain, and where it belongs (project, client, party) for the overview column. */
function billChains(
  po: IPoBreakdownRecord,
  docs: {
    jmcNumber: string | null | undefined;
    reportNumber?: string | null;
    invoiceNumber?: string | null;
  }
): Pick<IBillRow, 'documentReferenceHierarchy' | 'docWorkspaceContext'> {
  return {
    documentReferenceHierarchy: DocReferenceHierarchy.forBill({
      poNumber: po.poNumber,
      ...docs,
    }),
    docWorkspaceContext: {
      projectName: po.projectName ?? '—',
      siteLocationSubtitle: po.projectLocation ?? '',
      companyName: po.projectCompany ?? undefined,
      partyName: po.partyName ?? undefined,
    },
  };
}

function buildJmcRow(
  po: IPoBreakdownRecord,
  jmc: IPoBreakdownJmc,
  side: EDocContext
): IBillRow {
  const invoice = isNoInvoice(jmc) ? null : jmc.invoice;
  const money = invoiceMoney(invoice, side);
  const stage = resolveJmcStage(jmc, side, money);

  return {
    id: jmc.id,
    side,
    poId: po.id,
    poNumber: po.poNumber,
    partyName: po.partyName,
    projectId: po.projectId ?? null,
    projectName: po.projectName ?? null,
    projectStatus: po.projectStatus ?? null,
    jmcId: jmc.id,
    jmcNumber: jmc.jmcNumber,
    reportId: jmc.report?.id ?? null,
    reportNumber: jmc.report?.reportNumber ?? null,
    invoiceId: invoice?.id ?? null,
    isNoInvoice: isNoInvoice(jmc),
    invoiceNumber: invoice?.invoiceNumber ?? null,
    invoiceStatus: invoice?.status ?? null,
    invoiceTotal: money?.total ?? null,
    paidTotal: money?.paid ?? null,
    balance: money?.balance ?? null,
    toBook: money?.toBook ?? 0,
    awaitingTransfer: money?.awaitingTransfer ?? 0,
    gst: invoice?.gst ?? null,
    tds: invoice?.tds ?? null,
    // Shown whenever the report is missing (whatever the invoice), hidden once there is one.
    canAddReport: !jmc.report && !isRejected(jmc.status),
    ...stageFields(stage, side),
    ...billChains(po, {
      jmcNumber: jmc.jmcNumber,
      reportNumber: jmc.report?.reportNumber,
      invoiceNumber: invoice?.invoiceNumber,
    }),
    poAmountSegments: poAmountSegments(po),
    invoiceAmountSegments: invoiceAmountSegments(invoice, side),
    paymentSummary: invoice?.paymentSummary ?? null,
    searchText: buildSearchText([
      po.poNumber,
      po.partyName,
      po.projectName,
      jmc.jmcNumber,
      jmc.report?.reportNumber,
      invoice?.invoiceNumber,
    ]),
  };
}

/** A PO with no JMC yet: one row whose next step is the JMC. */
function buildPoRow(po: IPoBreakdownRecord, side: EDocContext): IBillRow {
  const stage = isRejected(po.status)
    ? EBillStage.PO_REJECTED
    : EBillStage.ADD_JMC;

  return {
    id: po.id,
    side,
    poId: po.id,
    poNumber: po.poNumber,
    partyName: po.partyName,
    projectId: po.projectId ?? null,
    projectName: po.projectName ?? null,
    projectStatus: po.projectStatus ?? null,
    jmcId: null,
    jmcNumber: undefined,
    reportId: null,
    reportNumber: null,
    invoiceId: null,
    isNoInvoice: false,
    invoiceNumber: null,
    invoiceStatus: null,
    invoiceTotal: null,
    paidTotal: null,
    balance: null,
    toBook: 0,
    awaitingTransfer: 0,
    gst: null,
    tds: null,
    canAddReport: false,
    ...stageFields(stage, side),
    ...billChains(po, { jmcNumber: undefined }),
    poAmountSegments: poAmountSegments(po),
    invoiceAmountSegments: BILL_EMPTY_AMOUNT_SEGMENTS,
    paymentSummary: null,
    searchText: buildSearchText([po.poNumber, po.partyName, po.projectName]),
  };
}

const formatBillMoney = (amount: number): string =>
  new Intl.NumberFormat(APP_CONFIG.NUMBER_FORMATS.LOCALE, {
    style: 'currency',
    currency: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
    maximumFractionDigits: 2,
  }).format(amount);

/** PO value not invoiced yet: PO total less its numbered, non-rejected invoices (the PO ceiling). */
function poValueLeft(po: IPoBreakdownRecord): number {
  const invoiced = po.jmcs.reduce((sum, jmc) => {
    const { invoice } = jmc;
    return invoice?.invoiceNumber && !isRejected(invoice.status)
      ? sum + invoice.totalAmount
      : sum;
  }, 0);
  return po.totalAmount - invoiced;
}

/**
 * A finished "No invoice" JMC has nothing left. When its PO still has value to invoice, its
 * (latest) row says the next JMC is due, with what is left; otherwise it reads Completed.
 */
function markNextJmc(
  po: IPoBreakdownRecord,
  rows: IBillRow[],
  side: EDocContext
): IBillRow[] {
  const left = poValueLeft(po);
  const lastDone = rows
    .map(row => row.stage)
    .lastIndexOf(EBillStage.NO_INVOICE);
  if (lastDone < 0 || isRejected(po.status) || !isDue(left)) {
    return rows;
  }
  return rows.map((row, index) =>
    index === lastDone
      ? {
          ...row,
          ...stageFields(EBillStage.NEXT_JMC, side),
          stageHint: BILL_PO_LEFT_HINT(formatBillMoney(left)),
        }
      : row
  );
}

/** One row per JMC (with its PO, report, invoice and payments); a PO with no JMC gets one row. */
export function buildBillRows(
  records: readonly IPoBreakdownRecord[],
  side: EDocContext
): IBillRow[] {
  return records.flatMap(po =>
    po.jmcs.length
      ? markNextJmc(
          po,
          po.jmcs.map(jmc => buildJmcRow(po, jmc, side)),
          side
        )
      : [buildPoRow(po, side)]
  );
}

export function summarizeBills(rows: readonly IBillRow[]): IBillTotals {
  const byGroup = Object.values(EBillStageGroup).reduce(
    (acc, group) => ({ ...acc, [group]: 0 }),
    {} as Record<EBillStageGroup, number>
  );

  let invoiced = 0;
  let paid = 0;
  let balance = 0;

  for (const row of rows) {
    byGroup[row.stageGroup] += 1;
    // A rejected invoice does not count as invoiced.
    if (row.stage !== EBillStage.INVOICE_REJECTED) {
      invoiced += row.invoiceTotal ?? 0;
      paid += row.paidTotal ?? 0;
    }
    // Only approved invoices can be paid: their balance is what is due now.
    if (row.stageGroup === EBillStageGroup.PAYMENT) {
      balance += row.balance ?? 0;
    }
  }

  return { bills: rows.length, byGroup, invoiced, paid, balance };
}

/** Payment needs an approved invoice; says why the payment action is blocked. */
export function billPaymentDisableReason(row: IBillRow): string | undefined {
  if (row.stage === EBillStage.INVOICE_APPROVAL) {
    return 'Approve the invoice first';
  }
  if (row.stage === EBillStage.INVOICE_REJECTED) {
    return 'The invoice was rejected';
  }
  return undefined;
}

/** A purchase invoice needs its report first. */
export function billInvoiceDisableReason(row: IBillRow): string | undefined {
  if (row.stage === EBillStage.ADD_REPORT) {
    return 'Add the report first: a purchase invoice needs it';
  }
  if (row.stage === EBillStage.REPORT_REJECTED) {
    return 'The report was rejected';
  }
  return undefined;
}

/** Held GST still to be released (vendor) / received (client); hidden once settled or not held. */
export function billHasGstToSettle(row: IBillRow): boolean {
  return (
    !!row.gst?.isGstHold &&
    row.gst.settlementStatus !== 'SETTLED' &&
    isDue(row.gst.gstAmount)
  );
}

/** The vendor's held GST waits for the GSTR-2B match; a booked release waits for its transfer. */
export function billGstSettleDisableReason(row: IBillRow): string | undefined {
  if (row.gst?.settlementStatus === 'IN_PROCESS') {
    return 'GST release is already booked: pay it by bank transfer';
  }
  if (row.side === EDocContext.PURCHASE && !row.gst?.isVerified) {
    return 'Verify the invoice in GSTR-2B first';
  }
  return undefined;
}

/** The invoice has TDS (vendor: deducted by us; client: deducted by them). */
export function billHasTds(row: IBillRow): boolean {
  return !!row.tds && isDue(row.tds.tdsAmount);
}

/** Vendor TDS is verified in 26Q only after its challan. */
export function billTdsVerifyDisableReason(row: IBillRow): string | undefined {
  if (row.side === EDocContext.PURCHASE && !row.tds?.isDeposited) {
    return 'Record the TDS challan first';
  }
  return undefined;
}

/**
 * The PO detail's project, from the row itself: across every project the detail opens on the
 * row's PO without picking (filtering to) its project first.
 */
export function buildBillDetailTarget(
  row: IBillRow,
  projectStatusOptions: readonly { value: string; label: string }[]
): IProjectDocumentStatusTarget {
  const party = [row.partyName ?? row.poId];
  return {
    id: row.projectId ?? '',
    projectName: row.projectName ?? '—',
    projectStatus: row.projectStatus
      ? String(
          getMappedValueFromArrayOfObjects(
            [...projectStatusOptions],
            row.projectStatus
          )
        )
      : '',
    projectLocation: row.docWorkspaceContext.siteLocationSubtitle || null,
    stakeholders: {
      company: row.docWorkspaceContext.companyName
        ? { name: row.docWorkspaceContext.companyName }
        : null,
      // The detail shows a side only when the project has a party on it: this row's party.
      siteContractors: row.side === EDocContext.SALES ? party : [],
      vendors: row.side === EDocContext.PURCHASE ? party : [],
    },
  };
}
