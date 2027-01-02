import { ICONS } from '@shared/constants';
import { EDocContext } from '../../types/doc.enum';
import type { TWorkspaceDocMetricsKind } from '../types/workspace-doc-metrics.types';
import { IDocumentMetricsGetResponseDto } from '../schemas/get-document-metrics.schema';
import {
  EDocMoneyTone,
  IDocMoneyCard,
  IDocMoneyNote,
} from '../types/doc-money-summary.interface';

/** Notes with nothing in them are left out. */
function notes(...list: IDocMoneyNote[]): IDocMoneyNote[] {
  return list.filter(note => note.value > 0);
}

/**
 * The money cards of a workspace document tab: how much it holds and how far it has got
 * (PO value billed / still to bill, invoices settled / outstanding, …). Tabs with nothing to
 * add in rupees (JMC, report, loss) get none.
 */
export function buildDocMoneyCards(
  kind: TWorkspaceDocMetricsKind,
  side: EDocContext | null,
  all: IDocumentMetricsGetResponseDto | null
): IDocMoneyCard[] {
  const isVendor = side === EDocContext.PURCHASE;
  const isSales = side === EDocContext.SALES;
  /** Money settled with the party: we pay vendors, contractors pay us. */
  const settledLabel = isVendor ? 'Paid' : isSales ? 'Received' : 'Settled';

  switch (kind) {
    case 'po': {
      const po = all?.po;
      return [
        {
          id: 'poBilling',
          title: 'PO billing',
          icon: ICONS.COMMON.FILE,
          totalLabel: 'Approved PO value (with GST)',
          total: po?.approvedAmount ?? 0,
          parts: [
            {
              label: 'Billed',
              value: po?.billedAmount ?? 0,
              tone: EDocMoneyTone.DONE,
              hint: 'Approved invoices against these POs',
            },
            {
              label: 'Still to bill',
              value: po?.toBillAmount ?? 0,
              tone: EDocMoneyTone.OPEN,
              hint: 'PO value not invoiced yet',
            },
          ],
          notes: notes(
            {
              label: `${settledLabel} on invoices`,
              value: po?.paidAmount ?? 0,
            },
            {
              label: isSales ? 'Advance received' : 'Advance paid',
              value: po?.advanceAmount ?? 0,
            },
            { label: 'POs waiting approval', value: po?.pendingAmount ?? 0 }
          ),
        },
      ];
    }
    case 'invoice': {
      const invoice = all?.invoice;
      return [
        {
          id: 'invoiceSettlement',
          title: isVendor
            ? 'Payment to vendors'
            : isSales
              ? 'Payment from contractors'
              : 'Invoice settlement',
          icon: ICONS.EXPENSE.MONEY,
          totalLabel: 'Billed — approved invoices (with GST)',
          total: invoice?.billedAmount ?? 0,
          parts: [
            {
              label: settledLabel,
              value: invoice?.settledAmount ?? 0,
              tone: EDocMoneyTone.DONE,
              hint: 'Bank transfers, advance adjusted and held GST moved',
            },
            {
              label: 'TDS deducted',
              value: invoice?.tdsAmount ?? 0,
              tone: EDocMoneyTone.MUTED,
              hint: 'Not payable to the party; goes to the TDS register',
            },
            {
              label: 'Outstanding',
              value: invoice?.outstandingAmount ?? 0,
              tone: EDocMoneyTone.OPEN,
              hint: isVendor
                ? 'Still to pay on approved invoices'
                : 'Still to receive on approved invoices',
            },
          ],
          notes: notes(
            { label: 'Taxable', value: invoice?.taxableAmount ?? 0 },
            { label: 'GST', value: invoice?.gstAmount ?? 0 },
            {
              label: 'Invoices waiting approval',
              value: invoice?.pendingAmount ?? 0,
            }
          ),
        },
      ];
    }
    case 'bookPayment': {
      const booking = all?.bookPayment;
      return [
        {
          id: 'bookingTransfer',
          title: 'Bank transfer of bookings',
          icon: ICONS.EXPENSE.MONEY,
          totalLabel: 'Booked amount',
          total: booking?.bookedAmount ?? 0,
          parts: [
            {
              label: 'Transfer done',
              value: booking?.transferredAmount ?? 0,
              count: booking?.transferredCount ?? 0,
              tone: EDocMoneyTone.DONE,
            },
            {
              label: 'Transfer pending',
              value: booking?.toTransferAmount ?? 0,
              count: booking?.transferPendingCount ?? 0,
              tone: EDocMoneyTone.OPEN,
            },
          ],
        },
      ];
    }
    case 'advance': {
      const advance = all?.advance;
      return [
        {
          id: 'advanceAdjustment',
          title: 'Advance adjustment',
          icon: ICONS.EXPENSE.MONEY,
          totalLabel: isSales
            ? 'Advance received (approved)'
            : isVendor
              ? 'Advance paid (approved)'
              : 'Advances (approved)',
          total: advance?.approvedAmount ?? 0,
          parts: [
            {
              label: 'Adjusted in invoices',
              value: advance?.adjustedAmount ?? 0,
              tone: EDocMoneyTone.DONE,
            },
            {
              label: isSales ? 'Refunded / retained' : 'Refunded / loss',
              value: advance?.recoveredAmount ?? 0,
              tone: EDocMoneyTone.MUTED,
            },
            {
              label: 'Still to adjust',
              value: advance?.unadjustedAmount ?? 0,
              tone: EDocMoneyTone.OPEN,
            },
          ],
          notes: notes({
            label: 'Advances waiting approval',
            value: advance?.pendingAmount ?? 0,
          }),
        },
      ];
    }
    case 'gst':
    case 'tds': {
      const register = all?.[kind];
      const total = register?.totalAmount ?? 0;
      const verified = register?.verifiedAmount ?? 0;
      const label = kind === 'gst' ? 'GST' : 'TDS';
      return [
        {
          id: `${kind}Amounts`,
          title: `${label} verification`,
          icon: ICONS.COMMON.CHART,
          totalLabel: `${label} in the register`,
          total,
          parts: [
            { label: 'Verified', value: verified, tone: EDocMoneyTone.DONE },
            {
              label: 'Not verified',
              value: Math.max(total - verified, 0),
              tone: EDocMoneyTone.OPEN,
            },
          ],
          notes:
            kind === 'gst'
              ? notes({
                  label: 'Held, not settled',
                  value: all?.gst?.holdPendingAmount ?? 0,
                })
              : notes({
                  label: 'Challan not deposited',
                  value: all?.tds?.challanPendingAmount ?? 0,
                }),
        },
      ];
    }
    case 'bankTransfer': {
      const transfer = all?.bankTransfer;
      return [
        {
          id: 'moneyMoved',
          title: isSales ? 'Money received' : 'Money moved',
          icon: ICONS.EXPENSE.MONEY,
          totalLabel: 'All transfers',
          total: transfer?.totalAmount ?? 0,
          parts: [
            {
              label: 'Invoices',
              value: transfer?.invoiceAmount ?? 0,
              tone: EDocMoneyTone.INFO,
            },
            {
              label: 'Advances',
              value: transfer?.advanceAmount ?? 0,
              tone: EDocMoneyTone.OPEN,
            },
            {
              label: 'GST',
              value: transfer?.gstAmount ?? 0,
              tone: EDocMoneyTone.DONE,
            },
          ],
          notes: isSales
            ? []
            : notes(
                { label: 'Paid out', value: transfer?.paidAmount ?? 0 },
                {
                  label: 'Refunds received',
                  value: transfer?.receivedAmount ?? 0,
                }
              ),
        },
      ];
    }
    case 'paymentRequest': {
      const request = all?.paymentRequest;
      const requested = request?.requestedAmount ?? 0;
      const approved = request?.approvedAmount ?? 0;
      const pending = request?.pendingAmount ?? 0;
      return [
        {
          id: 'requestAmounts',
          title: 'Payment requests',
          icon: ICONS.EXPENSE.MONEY,
          totalLabel: 'Requested',
          total: requested,
          parts: [
            { label: 'Approved', value: approved, tone: EDocMoneyTone.DONE },
            {
              label: 'Waiting approval',
              value: pending,
              tone: EDocMoneyTone.OPEN,
            },
            {
              label: 'Rejected / cut',
              value: Math.max(requested - approved - pending, 0),
              tone: EDocMoneyTone.MUTED,
              hint: 'Rejected requests, and what approval cut from the rest',
            },
          ],
        },
      ];
    }
    default:
      return [];
  }
}
