import { ICONS } from '@shared/constants';
import { EInvoiceLedgerPaymentStatus } from '../types/invoice-ledger.enum';
import { IInvoiceLedgerRecordDto } from '../types/invoice-ledger.dto';
import {
  IInvoiceLedgerPaymentRow,
  IInvoiceLedgerRowTag,
  IInvoiceLedgerSideConfig,
  IInvoiceLedgerTableRow,
} from '../types/invoice-ledger.interface';
import {
  formatLedgerPeriod,
  formatLedgerStatus,
} from './invoice-ledger-format.util';

const INR = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

const percent = (rate: number | null): string =>
  rate === null || rate === undefined ? '' : `${Number(rate)}%`;

/** "18% · Held" / "18% · Not held"; empty when the invoice carries no GST. */
function gstNote(record: IInvoiceLedgerRecordDto): string {
  if (!record.gstAmount) {
    return '';
  }
  return [percent(record.gstPercentage), record.isGstHold ? 'Held' : 'Not held']
    .filter(Boolean)
    .join(' · ');
}

/** "1 transfer" / "3 transfers"; empty when nothing was paid yet. */
function transfersNote(count: number): string {
  if (!count) {
    return '';
  }
  return `${count} ${count === 1 ? 'transfer' : 'transfers'}`;
}

/**
 * Share of the invoice's net payable (basic − TDS + GST, GST left out while held), e.g. 64.2;
 * null when there is nothing payable to compare with.
 */
function shareOfNetPayable(
  record: IInvoiceLedgerRecordDto,
  amount: number
): number | null {
  const gst = record.isGstHold && record.gstAmount > 0 ? 0 : record.gstAmount;
  const netPayable = record.taxableAmount - record.tdsAmount + gst;
  return netPayable > 0 ? Math.round((amount / netPayable) * 1000) / 10 : null;
}

/** `amount` as a share of `base`, e.g. 64.2; null when there is no base to compare with. */
function shareOf(amount: number, base: number): number | null {
  return base > 0 ? Math.round((amount / base) * 1000) / 10 : null;
}

/**
 * "49% of gross · 58% of taxable due"; empty once nothing is due. The taxable share can pass
 * 100% while the outstanding still carries GST.
 */
function outstandingNote(record: IInvoiceLedgerRecordDto): string {
  if (!record.outstandingAmount) {
    return '';
  }
  const ofGross = shareOf(record.outstandingAmount, record.grossAmount);
  const ofTaxable = shareOf(record.outstandingAmount, record.taxableAmount);
  const parts = [
    ofGross === null ? '' : `${ofGross}% of gross`,
    ofTaxable === null ? '' : `${ofTaxable}% of taxable`,
  ].filter(Boolean);
  return parts.length ? `${parts.join(' · ')} due` : '';
}

/**
 * "Cleared later" when the bill was still due at the period end but is fully paid today (e.g.
 * raised in FY 25-26, cleared in FY 26-27).
 */
function clearedLaterTag(
  record: IInvoiceLedgerRecordDto,
  sideConfig: IInvoiceLedgerSideConfig
): IInvoiceLedgerRowTag | null {
  const clearedLater =
    record.paymentStatus !== EInvoiceLedgerPaymentStatus.PAID &&
    record.paymentStatusToday === EInvoiceLedgerPaymentStatus.PAID;
  return clearedLater
    ? {
        label: 'Cleared later',
        hint: `Still due at the end of this period; fully ${sideConfig.paidLabel.toLowerCase()} since`,
        icon: ICONS.ACTIONS.CHECK_CIRCLE,
        tone: 'success',
      }
    : null;
}

/** Why a bill dated outside the chosen period is listed: it was paid / received in the period. */
function outsidePeriodTag(
  record: IInvoiceLedgerRecordDto,
  sideConfig: IInvoiceLedgerSideConfig
): IInvoiceLedgerRowTag | null {
  if (!record.isOutsidePeriod) {
    return null;
  }
  const paid = sideConfig.paidLabel.toLowerCase();
  switch (record.outsidePeriodSide) {
    case 'BEFORE':
      return {
        label: 'Earlier bill',
        hint: `Billed before this period; listed because it was ${paid} in it`,
        icon: ICONS.COMMON.HISTORY,
        tone: 'info',
      };
    case 'AFTER':
      return {
        label: 'Later bill',
        hint: `Billed after this period; listed because it was ${paid} in it`,
        icon: ICONS.COMMON.CLOCK,
        tone: 'info',
      };
    default:
      return {
        label: 'Outside period',
        hint: `Billed outside the chosen period; listed because it was ${paid} in it`,
        icon: ICONS.COMMON.CLOCK,
        tone: 'info',
      };
  }
}

/**
 * "50.8% received · 2 transfers · ₹40,000.00 earlier"; empty when nothing was received / paid.
 * "Earlier" is what was received / paid on the invoice before the chosen period.
 */
function paidNote(
  record: IInvoiceLedgerRecordDto,
  sideConfig: IInvoiceLedgerSideConfig
): string {
  const share = record.paidAmount
    ? shareOfNetPayable(record, record.paidAmount)
    : null;
  return [
    share === null ? '' : `${share}% ${sideConfig.paidLabel.toLowerCase()}`,
    transfersNote(record.payments.length),
    record.paidEarlier > 0 ? `${INR.format(record.paidEarlier)} earlier` : '',
  ]
    .filter(Boolean)
    .join(' · ');
}

/** One ledger row: the API record plus the labels and bracket notes the table shows. */
export function buildLedgerTableRow(
  record: IInvoiceLedgerRecordDto,
  sideConfig: IInvoiceLedgerSideConfig
): IInvoiceLedgerTableRow {
  return {
    id: record.id,
    partyName: record.partyName ?? '—',
    // Party is its own column; the overview shows client and project only.
    docWorkspaceContext: {
      companyName: record.companyName ?? '—',
      projectName: record.siteName,
      siteLocationSubtitle: [record.siteCity, record.siteState]
        .filter(Boolean)
        .join(', '),
    },
    invoiceNumber: record.invoiceNumber ?? '—',
    invoiceDate: record.invoiceDate,
    // A bill from another period is here only for its payment in the chosen period.
    periodLabel:
      formatLedgerPeriod(record.financialYear, record.quarter) || '—',
    periodTag: outsidePeriodTag(record, sideConfig),
    poNumber: record.poNumber ?? '—',
    taxableAmount: record.taxableAmount,
    cgstAmount: record.cgstAmount,
    sgstAmount: record.sgstAmount,
    igstAmount: record.igstAmount,
    gstAmount: record.gstAmount,
    gstAmountNote: gstNote(record),
    grossAmount: record.grossAmount,
    tdsAmount: record.tdsAmount,
    tdsAmountNote: record.tdsAmount ? percent(record.tdsPercentage) : '',
    advanceAdjusted: sideConfig.showAdvance ? record.advanceAdjusted : 0,
    paidAmount: record.paidAmount,
    paidAmountNote: paidNote(record, sideConfig),
    outstandingAmount: record.outstandingAmount,
    outstandingAmountNote: outstandingNote(record),
    outstandingAmountTag: clearedLaterTag(record, sideConfig),
    paymentStatusLabel: formatLedgerStatus(record.paymentStatus),
    payments: buildLedgerPaymentRows(record),
  };
}

/** Transfers that paid the invoice, for the row's "Payment dates" cell. */
export function buildLedgerPaymentRows(
  record: IInvoiceLedgerRecordDto
): IInvoiceLedgerPaymentRow[] {
  return record.payments.map((payment, index) => ({
    id: `${record.id}-${index}`,
    date: payment.date,
    amount: payment.amount,
  }));
}
