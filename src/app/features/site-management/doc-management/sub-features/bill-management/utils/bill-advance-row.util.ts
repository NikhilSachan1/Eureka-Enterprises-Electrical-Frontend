import type { IDocAmountSegment } from '@features/site-management/doc-management/shared/types/doc-amount.interface';
import { EDocAmountTone } from '@features/site-management/doc-management/shared/types/doc-amount.types';
import { ADVANCE_SIDE_TEXT } from '@features/site-management/doc-management/sub-features/advance-payment-management/constants/advance-side.constants';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import type {
  IPoBreakdownAdvance,
  IPoBreakdownRecord,
} from '@features/site-management/project-management/types/po-breakdown.interface';
import { EDataType, IOptionDropdown } from '@shared/types';
import { roundCurrencyAmount } from '@shared/utility/number.util';
import {
  BILL_ADVANCE_ACTION_REASON,
  BILL_ADVANCE_HINT,
  BILL_EMPTY_AMOUNT_SEGMENTS,
  BILL_SETTLE_INVOICE_REASON,
} from '../constants/bill.constants';
import { EBillStage, EBillStageGroup } from '../types/bill.enum';
import type {
  IBillAdvance,
  IBillAdvanceMoney,
  IBillRow,
} from '../types/bill.interface';
import {
  billChains,
  buildSearchText,
  formatBillMoney,
  isApproved,
  isDue,
  isRejected,
  poAmountSegments,
  poValueLeft,
  stageFields,
} from './bill-row-parts.util';

/** Where the money of one advance stands. Only money that moved can be settled. */
function advanceMoney(advance: IPoBreakdownAdvance): IBillAdvanceMoney {
  // `unsettled` is the amount less everything used: invoices, refunds and losses together.
  const used = advance.amount - advance.unsettled;
  const moved = Math.min(advance.amount, advance.paidAmount);
  const settleable = isApproved(advance.status)
    ? roundCurrencyAmount(Math.max(moved - used, 0))
    : 0;
  return {
    settleable,
    closable: roundCurrencyAmount(
      Math.max(settleable - (advance.pendingLoss?.amount ?? 0), 0)
    ),
    toMove: roundCurrencyAmount(
      Math.max(advance.amount - advance.paidAmount, 0)
    ),
    recovered: roundCurrencyAmount(Math.max(used - advance.settledAmount, 0)),
  };
}

/**
 * The PO's approved advances with money that can be settled against an invoice now (money waiting
 * for a write-off approval is left out).
 */
export function settleableAdvances(po: IPoBreakdownRecord): {
  ids: string[];
  total: number;
} {
  const open = po.advances
    .map(advance => ({
      id: advance.id,
      amount: advanceMoney(advance).closable,
    }))
    .filter(({ amount }) => isDue(amount));
  return {
    ids: open.map(({ id }) => id),
    total: roundCurrencyAmount(
      open.reduce((sum, { amount }) => sum + amount, 0)
    ),
  };
}

/** What is still open on an invoice row for an advance: a booked vendor payment is already taken. */
export function billSettleDue(row: IBillRow): number {
  return row.side === EDocContext.PURCHASE ? row.toBook : (row.balance ?? 0);
}

/** Why an advance cannot be settled in this invoice; undefined when it can. */
function settleInvoiceReason(row: IBillRow): string | undefined {
  if (isRejected(row.invoiceStatus)) {
    return BILL_SETTLE_INVOICE_REASON.rejected;
  }
  if (!isApproved(row.invoiceStatus)) {
    return BILL_SETTLE_INVOICE_REASON.notApproved;
  }
  if (isDue(billSettleDue(row))) {
    return undefined;
  }
  if (isDue(row.awaitingTransfer)) {
    return BILL_SETTLE_INVOICE_REASON.booked(
      formatBillMoney(row.awaitingTransfer)
    );
  }
  return row.side === EDocContext.PURCHASE
    ? BILL_SETTLE_INVOICE_REASON.paid
    : BILL_SETTLE_INVOICE_REASON.received;
}

/** The PO's invoices to settle against; the ones that cannot be picked say why. */
function settleInvoiceOptions(
  invoiceRows: readonly IBillRow[]
): IOptionDropdown[] {
  return invoiceRows
    .filter(row => row.invoiceId !== null)
    .map(row => {
      const reason = settleInvoiceReason(row);
      return {
        label: [row.invoiceNumber, row.partyName].filter(Boolean).join(' — '),
        value: row.invoiceId as string,
        disabled: !!reason,
        disabledReason:
          reason ??
          BILL_SETTLE_INVOICE_REASON.due(formatBillMoney(billSettleDue(row))),
      };
    });
}

function resolveAdvanceStage(
  advance: IPoBreakdownAdvance,
  money: IBillAdvanceMoney,
  hasInvoiceToSettle: boolean,
  hasInvoiceToCome: boolean
): EBillStage {
  if (isRejected(advance.status)) {
    return EBillStage.ADVANCE_REJECTED;
  }
  if (!isApproved(advance.status)) {
    return EBillStage.ADVANCE_APPROVAL;
  }
  if (advance.pendingLoss) {
    return EBillStage.ADVANCE_LOSS_APPROVAL;
  }
  if (!isDue(advance.unsettled)) {
    return EBillStage.ADVANCE_SETTLED;
  }
  if (isDue(money.settleable) && hasInvoiceToSettle) {
    return EBillStage.ADVANCE_TO_SETTLE;
  }
  // Part of it may have come in; the rest is still the next thing to chase.
  if (isDue(money.toMove)) {
    return EBillStage.ADVANCE_MONEY_DUE;
  }
  return hasInvoiceToCome
    ? EBillStage.ADVANCE_INVOICE_PENDING
    : EBillStage.ADVANCE_TO_CLOSE;
}

/** Why there is nothing to settle against: no invoice, not approved yet, or all covered. */
function invoicePendingHint(
  amount: string,
  invoiceRows: readonly IBillRow[]
): string {
  const invoices = invoiceRows.filter(
    row => row.invoiceId !== null && !isRejected(row.invoiceStatus)
  );
  if (!invoices.length) {
    return BILL_ADVANCE_HINT.noInvoice(amount);
  }
  return invoices.some(row => !isApproved(row.invoiceStatus))
    ? BILL_ADVANCE_HINT.invoiceNotApproved(amount)
    : BILL_ADVANCE_HINT.invoicesCovered(amount);
}

function advanceStageHint(
  stage: EBillStage,
  advance: IPoBreakdownAdvance,
  money: IBillAdvanceMoney,
  invoiceRows: readonly IBillRow[],
  side: EDocContext
): string | null {
  switch (stage) {
    case EBillStage.ADVANCE_APPROVAL:
      return BILL_ADVANCE_HINT.approval;
    case EBillStage.ADVANCE_LOSS_APPROVAL:
      return BILL_ADVANCE_HINT.lossApproval(
        formatBillMoney(advance.pendingLoss?.amount ?? 0),
        ADVANCE_SIDE_TEXT[side].lossShort
      );
    case EBillStage.ADVANCE_INVOICE_PENDING:
      return invoicePendingHint(formatBillMoney(money.settleable), invoiceRows);
    case EBillStage.ADVANCE_TO_SETTLE:
      return BILL_ADVANCE_HINT.toSettle(formatBillMoney(money.settleable));
    case EBillStage.ADVANCE_TO_CLOSE:
      return BILL_ADVANCE_HINT.toClose(formatBillMoney(money.settleable));
    case EBillStage.ADVANCE_MONEY_DUE:
      return side === EDocContext.PURCHASE
        ? BILL_ADVANCE_HINT.toPay(formatBillMoney(money.toMove))
        : BILL_ADVANCE_HINT.toReceive(formatBillMoney(money.toMove));
    default:
      return null;
  }
}

/** Advance, paid / received, settled, refunded or lost, and what is left: the advance's money. */
function advanceAmountSegments(
  advance: IPoBreakdownAdvance,
  money: IBillAdvanceMoney,
  side: EDocContext
): IDocAmountSegment[] {
  const line = (
    label: string,
    value: number,
    tone: EDocAmountTone
  ): IDocAmountSegment => ({
    dataType: EDataType.CURRENCY,
    label,
    value,
    tone,
  });
  return [
    line('Advance', advance.amount, EDocAmountTone.TOTAL),
    line(
      side === EDocContext.PURCHASE ? 'Paid' : 'Received',
      advance.paidAmount,
      EDocAmountTone.PAID
    ),
    line('Settled in invoices', advance.settledAmount, EDocAmountTone.BOOKED),
    ...(money.recovered > 0
      ? [
          line(
            side === EDocContext.PURCHASE
              ? 'Refunded / lost'
              : 'Refunded / retained',
            money.recovered,
            EDocAmountTone.DEDUCTION
          ),
        ]
      : []),
    ...(advance.pendingLoss
      ? [
          line(
            ADVANCE_SIDE_TEXT[side].lossPendingShort,
            advance.pendingLoss.amount,
            EDocAmountTone.PENDING
          ),
        ]
      : []),
    // A rejected advance is void: nothing is left on it.
    ...(isRejected(advance.status)
      ? []
      : [line('Left to settle', advance.unsettled, EDocAmountTone.PENDING)]),
  ];
}

/**
 * With no invoice to settle against: the JMC ready for its invoice, and whether the PO can still
 * get one (a JMC is on its way, or the PO has value left to invoice).
 */
function nextInvoiceStep(
  po: IPoBreakdownRecord,
  invoiceRows: readonly IBillRow[]
): Pick<IBillAdvance, 'invoiceJmcId'> & { toCome: boolean } {
  const ready = invoiceRows.find(row => row.stage === EBillStage.ADD_INVOICE);
  const inProgress = invoiceRows.some(
    row =>
      row.jmcId !== null &&
      row.stageGroup !== EBillStageGroup.DONE &&
      row.stage !== EBillStage.NEXT_JMC &&
      row.stageGroup !== EBillStageGroup.REJECTED
  );
  return {
    invoiceJmcId: ready?.jmcId ?? null,
    toCome:
      !!ready ||
      inProgress ||
      (!isRejected(po.status) && isDue(poValueLeft(po))),
  };
}

function buildAdvanceRow(
  po: IPoBreakdownRecord,
  advance: IPoBreakdownAdvance,
  invoiceRows: readonly IBillRow[],
  side: EDocContext
): IBillRow {
  const money = advanceMoney(advance);
  const invoiceOptions = settleInvoiceOptions(invoiceRows);
  const hasInvoiceToSettle = invoiceOptions.some(option => !option.disabled);
  const next = nextInvoiceStep(po, invoiceRows);
  const stage = resolveAdvanceStage(
    advance,
    money,
    hasInvoiceToSettle,
    next.toCome
  );
  const isInvoicePending = stage === EBillStage.ADVANCE_INVOICE_PENDING;
  const isOpen = isApproved(advance.status) && isDue(advance.unsettled);

  return {
    id: advance.id,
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
    // The card above counts invoices only: an advance adds nothing to invoiced / paid / balance.
    invoiceTotal: null,
    paidTotal: null,
    balance: null,
    toBook: 0,
    awaitingTransfer: 0,
    gst: null,
    tds: null,
    canAddReport: false,
    advance: {
      id: advance.id,
      advanceNumber: advance.advanceNumber,
      amount: advance.amount,
      paidAmount: advance.paidAmount,
      settledAmount: advance.settledAmount,
      pendingLoss: advance.pendingLoss,
      ...money,
      isOpen,
      isBooked: isDue(advance.bookedAmount - advance.paidAmount),
      invoiceOptions,
      hasInvoiceToSettle,
      invoiceJmcId: isInvoicePending ? next.invoiceJmcId : null,
      amountSegments: advanceAmountSegments(advance, money, side),
    },
    settleAdvanceIds: [],
    advanceToSettleFirst: 0,
    ...stageFields(stage, side),
    stageHint: advanceStageHint(stage, advance, money, invoiceRows, side),
    ...billChains(po, {
      advanceNumber: advance.advanceNumber,
      jmcNumber: undefined,
    }),
    poAmountSegments: poAmountSegments(po),
    invoiceAmountSegments: BILL_EMPTY_AMOUNT_SEGMENTS,
    paymentSummary: null,
    searchText: buildSearchText([
      po.poNumber,
      po.partyName,
      po.projectName,
      advance.advanceNumber,
    ]),
  };
}

/** One row per advance of the PO. */
export function buildAdvanceRows(
  po: IPoBreakdownRecord,
  invoiceRows: readonly IBillRow[],
  side: EDocContext
): IBillRow[] {
  return po.advances.map(advance =>
    buildAdvanceRow(po, advance, invoiceRows, side)
  );
}

/**
 * The backend takes no payment on an invoice while its PO has an approved advance left: on sales
 * only money already received counts, on purchase the whole advance.
 */
function advanceBlockingPayment(
  po: IPoBreakdownRecord,
  side: EDocContext
): number {
  const left = po.advances
    .filter(({ status }) => isApproved(status))
    .reduce(
      (sum, advance) =>
        sum +
        Math.max(
          side === EDocContext.PURCHASE
            ? advance.unsettled
            : advanceMoney(advance).settleable,
          0
        ),
      0
    );
  return roundCurrencyAmount(left);
}

/** Invoices still due on a PO with advance left say so, and can be settled from their own row. */
export function markAdvanceAvailable(
  po: IPoBreakdownRecord,
  rows: readonly IBillRow[],
  side: EDocContext
): IBillRow[] {
  const { ids, total } = settleableAdvances(po);
  const advanceToSettleFirst = advanceBlockingPayment(po, side);
  const invoiceRows = rows.map(row =>
    row.invoiceId !== null ? { ...row, advanceToSettleFirst } : row
  );
  if (!ids.length) {
    return invoiceRows;
  }
  return invoiceRows.map(row =>
    row.invoiceId !== null &&
    !isRejected(row.invoiceStatus) &&
    isDue(billSettleDue(row))
      ? {
          ...row,
          settleAdvanceIds: ids,
          stageHint: BILL_ADVANCE_HINT.available(formatBillMoney(total)),
        }
      : row
  );
}

/** The whole balance waits for a write-off approval: nothing to settle or refund until then. */
function isHeldByPendingLoss({ pendingLoss, closable }: IBillAdvance): boolean {
  return !!pendingLoss && !isDue(closable);
}

/** "Settle advance" shows on an open advance, and on a due invoice whose PO has advance left. */
export function billHidesSettleAdvance(row: IBillRow): boolean {
  const { advance } = row;
  return advance
    ? !advance.isOpen || isHeldByPendingLoss(advance)
    : !row.settleAdvanceIds.length;
}

export function billSettleAdvanceDisableReason(
  row: IBillRow
): string | undefined {
  const { advance } = row;
  if (!advance) {
    return isApproved(row.invoiceStatus)
      ? undefined
      : BILL_ADVANCE_ACTION_REASON.approveInvoice;
  }
  if (!isDue(advance.settleable)) {
    return row.side === EDocContext.PURCHASE
      ? BILL_ADVANCE_ACTION_REASON.notPaid
      : BILL_ADVANCE_ACTION_REASON.notReceived;
  }
  return advance.hasInvoiceToSettle
    ? undefined
    : BILL_ADVANCE_ACTION_REASON.noInvoice;
}

/** Vendor advance: its payment is booked on approval and waits for the bank transfer. */
export function billAdvanceTransferDisableReason(
  row: IBillRow
): string | undefined {
  return row.advance && !row.advance.isBooked
    ? BILL_ADVANCE_ACTION_REASON.notBooked
    : undefined;
}

/** An open advance whose money has not fully moved: bank transfer / record receipt shows. */
export function billAdvanceNeedsMoney(row: IBillRow): boolean {
  return !!row.advance?.isOpen && isDue(row.advance.toMove);
}

/** Refund / write-off shows once money moved and some of it is still not used. */
export function billHidesCloseAdvance(row: IBillRow): boolean {
  return !row.advance?.isOpen || !isDue(row.advance.closable);
}
