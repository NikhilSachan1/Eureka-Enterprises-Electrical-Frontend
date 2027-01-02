import { EDocContext } from '../../types/doc.enum';
import { IDocumentMetricsGetResponseDto } from '../schemas/get-document-metrics.schema';
import {
  EDocMetricStatTone,
  IDocMetricStat,
  TDocMetricCounts,
} from '../types/doc-metric-stat.interface';
import type { TWorkspaceDocMetricsKind } from '../types/workspace-doc-metrics.types';
import {
  getGstVerifyPortalName,
  getTdsVerifyPortalName,
} from './tax-register-status.util';

/** Short rupee text for a figure beside a count (₹1.2 L). */
export type TDocMoneyFormatter = (value: number | undefined) => string;

const TOTAL_LABELS: Record<TWorkspaceDocMetricsKind, string> = {
  po: 'Total POs',
  jmc: 'Total JMCs',
  report: 'Total reports',
  invoice: 'Total invoices',
  bookPayment: 'Total bookings',
  advance: 'Total advances',
  loss: 'Total losses',
  gst: 'GST entries',
  tds: 'TDS entries',
  bankTransfer: 'Total transfers',
  paymentRequest: 'Total requests',
};

/** Documents that go through approval, so they get the approved / pending / rejected split. */
const APPROVAL_KINDS: readonly TWorkspaceDocMetricsKind[] = [
  'po',
  'jmc',
  'invoice',
  'advance',
  'loss',
  'paymentRequest',
];

/** Documents that can be locked, so they count open unlock requests. */
const UNLOCK_KINDS: readonly TWorkspaceDocMetricsKind[] = [
  'po',
  'jmc',
  'report',
  'invoice',
  'bookPayment',
];

const PENDING_FILTER = {
  approvalStatus: ['pending', 'pending approval', 'approval pending'],
};

/**
 * The count tiles of a workspace document tab: total, approval split, what is still open for the
 * document, and unlock requests. Money progress lives in the money cards, not here.
 */
export function buildDocMetricStats(
  kind: TWorkspaceDocMetricsKind,
  side: EDocContext | null,
  all: IDocumentMetricsGetResponseDto | null,
  money: TDocMoneyFormatter
): IDocMetricStat[] {
  const stats: IDocMetricStat[] = [
    {
      id: 'total',
      // Contractor side: the Loss tab lists advance we kept (retained), not money lost.
      label:
        kind === 'loss' && side === EDocContext.SALES
          ? 'Total retained'
          : TOTAL_LABELS[kind],
      value: all?.[kind]?.total ?? 0,
      filter:
        kind === 'bookPayment'
          ? { hasTransfer: null }
          : { approvalStatus: null },
      isPrimary: true,
    },
  ];

  if (APPROVAL_KINDS.includes(kind)) {
    const doc = all?.[kind] as TDocMetricCounts | undefined;
    const amounts = approvalAmounts(kind, all, money);
    stats.push(
      {
        id: 'approved',
        isSplit: true,
        label: 'Approved',
        value: doc?.approved ?? 0,
        tone: EDocMetricStatTone.SUCCESS,
        meta: amounts.approved,
        filter: { approvalStatus: 'approved' },
      },
      {
        id: 'pending',
        isSplit: true,
        label: 'Pending',
        value: doc?.pending ?? 0,
        tone: EDocMetricStatTone.WARNING,
        meta: amounts.pending,
        filter: PENDING_FILTER,
      },
      {
        id: 'rejected',
        isSplit: true,
        label: 'Rejected',
        value: doc?.rejected ?? 0,
        tone: EDocMetricStatTone.DANGER,
        filter: { approvalStatus: 'rejected' },
      }
    );
  }

  stats.push(...extraStats(kind, side, all, money));

  if (UNLOCK_KINDS.includes(kind)) {
    const doc = all?.[kind] as TDocMetricCounts | undefined;
    stats.push({
      id: 'unlock',
      label: 'Unlock requests',
      value: doc?.unlockRequests ?? 0,
      tone: EDocMetricStatTone.INFO,
    });
  }

  return stats;
}

/** Money behind the approved / pending counts, as a caption under them. */
function approvalAmounts(
  kind: TWorkspaceDocMetricsKind,
  all: IDocumentMetricsGetResponseDto | null,
  money: TDocMoneyFormatter
): { approved?: string; pending?: string } {
  switch (kind) {
    case 'po':
      return {
        approved: money(all?.po?.approvedAmount),
        pending: money(all?.po?.pendingAmount),
      };
    case 'invoice':
      return {
        approved: money(all?.invoice?.billedAmount),
        pending: money(all?.invoice?.pendingAmount),
      };
    case 'advance':
      return {
        approved: money(all?.advance?.approvedAmount),
        pending: money(all?.advance?.pendingAmount),
      };
    case 'loss':
      return {
        approved: money(all?.loss?.lossAmount),
        pending: money(all?.loss?.pendingAmount),
      };
    case 'paymentRequest':
      return {
        approved: money(all?.paymentRequest?.approvedAmount),
        pending: money(all?.paymentRequest?.pendingAmount),
      };
    default:
      return {};
  }
}

/** What each document adds beyond its approval split. */
function extraStats(
  kind: TWorkspaceDocMetricsKind,
  side: EDocContext | null,
  all: IDocumentMetricsGetResponseDto | null,
  money: TDocMoneyFormatter
): IDocMetricStat[] {
  const isVendor = side === EDocContext.PURCHASE;
  const isSales = side === EDocContext.SALES;

  switch (kind) {
    case 'jmc':
      return [
        {
          id: 'notInvoiced',
          label: 'Not invoiced yet',
          value: all?.jmc?.notInvoicedCount ?? 0,
          tone: EDocMetricStatTone.WARNING,
          hint: 'Approved JMCs with no invoice raised',
        },
        // Only generated contractor JMCs wait for a signed copy.
        ...(isVendor
          ? []
          : [
              {
                id: 'signed',
                label: 'Signed copy missing',
                value: all?.jmc?.signedCopyMissing ?? 0,
                tone: EDocMetricStatTone.DANGER,
              },
            ]),
      ];
    case 'invoice': {
      const invoice = all?.invoice;
      return [
        {
          id: 'paymentOpen',
          label: isVendor ? 'Payment to make' : 'Payment to receive',
          value: invoice?.paymentPendingCount ?? 0,
          tone: EDocMetricStatTone.WARNING,
          hint: 'Invoices not fully settled yet',
        },
        {
          id: 'gstOpen',
          label: 'GST to settle',
          value: invoice?.gstPendingCount ?? 0,
          tone: EDocMetricStatTone.WARNING,
        },
        {
          id: 'tdsOpen',
          label: 'TDS to settle',
          value: invoice?.tdsPendingCount ?? 0,
          tone: EDocMetricStatTone.WARNING,
        },
      ];
    }
    // Done / pending (amount and count) are in the money card; no split here.
    case 'advance':
      return [
        {
          id: 'unadjusted',
          label: 'With a balance',
          value: all?.advance?.unadjustedCount ?? 0,
          tone: EDocMetricStatTone.WARNING,
          hint: 'Advances still to adjust in invoices',
        },
      ];
    case 'gst': {
      const gst = all?.gst;
      const portal = side ? getGstVerifyPortalName(side) : 'the portal';
      return [
        {
          id: 'gstVerified',
          isSplit: true,
          label: 'Verified',
          hint: `Verified on ${portal}`,
          value: gst?.verified ?? 0,
          tone: EDocMetricStatTone.SUCCESS,
        },
        {
          id: 'gstUnverified',
          isSplit: true,
          label: 'Not verified',
          hint: `Not verified on ${portal} yet`,
          value: gst?.verificationPending ?? 0,
          tone: EDocMetricStatTone.WARNING,
        },
        {
          id: 'gstHoldPending',
          label: 'Held GST pending',
          value: gst?.holdPending ?? 0,
          tone: EDocMetricStatTone.WARNING,
          meta: money(gst?.holdPendingAmount),
        },
        // Only vendor GST release is booked first ("in process"); client GST is just received.
        ...(isSales
          ? []
          : [
              {
                id: 'gstHoldInProcess',
                label: 'Release in process',
                value: gst?.holdInProcess ?? 0,
                tone: EDocMetricStatTone.INFO,
              },
            ]),
        {
          id: 'gstHoldSettled',
          label: isSales
            ? 'Held GST received'
            : side
              ? 'Held GST released'
              : 'Held GST settled',
          value: gst?.holdSettled ?? 0,
          tone: EDocMetricStatTone.SUCCESS,
        },
      ];
    }
    case 'tds': {
      const tds = all?.tds;
      const portal = side ? getTdsVerifyPortalName(side) : '26Q / 26AS';
      const stats: IDocMetricStat[] = [
        {
          id: 'tdsVerified',
          isSplit: true,
          label: 'Verified',
          hint: `Verified on ${portal}`,
          value: tds?.verified ?? 0,
          tone: EDocMetricStatTone.SUCCESS,
        },
        {
          id: 'tdsUnverified',
          isSplit: true,
          label: 'Not verified',
          hint: `Not verified on ${portal} yet`,
          value: tds?.verificationPending ?? 0,
          tone: EDocMetricStatTone.WARNING,
        },
      ];
      // Only vendor TDS is deposited by us through a challan.
      if (!side || isVendor) {
        stats.push(
          {
            id: 'tdsChallanDone',
            label: 'Challan deposited',
            value: tds?.challanDeposited ?? 0,
            tone: EDocMetricStatTone.SUCCESS,
          },
          {
            id: 'tdsChallanPending',
            label: 'Challan pending',
            value: tds?.challanPending ?? 0,
            tone: EDocMetricStatTone.WARNING,
            meta: money(tds?.challanPendingAmount),
          }
        );
      }
      return stats;
    }
    default:
      return [];
  }
}
