import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { ICONS } from '@shared/constants';
import { BILL_STAGE_FILTER_FIELD } from '../constants/bill.constants';
import { EBillStageGroup } from '../types/bill.enum';
import { IBillTotals } from '../types/bill.interface';
import {
  EDocMetricStatTone,
  IDocMetricStat,
} from '@features/site-management/doc-management/shared/types/doc-metric-stat.interface';
import {
  EDocMoneyTone,
  IDocMoneyCard,
} from '@features/site-management/doc-management/shared/types/doc-money-summary.interface';

/** The PO tracker's money card: invoiced, and how much of it is paid / received. */
export function buildBillMoneyCards(
  totals: IBillTotals,
  side: EDocContext
): IDocMoneyCard[] {
  const isSales = side === EDocContext.SALES;
  return [
    {
      id: 'billPayment',
      title: isSales ? 'Payment from contractors' : 'Payment to vendors',
      icon: ICONS.PAYMENT.RECORD,
      totalLabel: 'Invoiced',
      total: totals.invoiced,
      parts: [
        {
          label: isSales ? 'Received' : 'Paid',
          value: totals.paid,
          tone: EDocMoneyTone.DONE,
        },
        {
          label: isSales ? 'Still to receive' : 'Still to pay',
          value: totals.balance,
          tone: EDocMoneyTone.OPEN,
        },
      ],
    },
  ];
}

const stage = (
  id: string,
  label: string,
  value: number,
  group: EBillStageGroup,
  tone: EDocMetricStatTone
): IDocMetricStat => ({
  id,
  label,
  value,
  tone,
  isSplit: true,
  filter: { [BILL_STAGE_FILTER_FIELD]: group },
});

/** The PO tracker's counts: all bills and where each one is (its next step). Click to filter. */
export function buildBillMetricStats(
  totals: IBillTotals,
  side: EDocContext
): IDocMetricStat[] {
  const isSales = side === EDocContext.SALES;
  const { byGroup } = totals;
  return [
    {
      id: 'all',
      label: 'Total tracked',
      value: totals.bills,
      isPrimary: true,
      filter: { [BILL_STAGE_FILTER_FIELD]: null },
    },
    stage(
      'todo',
      'Documents to add',
      byGroup[EBillStageGroup.TO_DO],
      EBillStageGroup.TO_DO,
      EDocMetricStatTone.NEUTRAL
    ),
    stage(
      'approval',
      'Approval pending',
      byGroup[EBillStageGroup.APPROVAL],
      EBillStageGroup.APPROVAL,
      EDocMetricStatTone.INFO
    ),
    stage(
      'payment',
      isSales ? 'Payment due' : 'To pay',
      byGroup[EBillStageGroup.PAYMENT],
      EBillStageGroup.PAYMENT,
      EDocMetricStatTone.WARNING
    ),
    stage(
      'advance',
      'Advance to settle',
      byGroup[EBillStageGroup.ADVANCE],
      EBillStageGroup.ADVANCE,
      EDocMetricStatTone.WARNING
    ),
    stage(
      'rejected',
      'Rejected',
      byGroup[EBillStageGroup.REJECTED],
      EBillStageGroup.REJECTED,
      EDocMetricStatTone.DANGER
    ),
    stage(
      'done',
      'Settled',
      byGroup[EBillStageGroup.DONE],
      EBillStageGroup.DONE,
      EDocMetricStatTone.SUCCESS
    ),
  ];
}
