import { APP_CONFIG } from '@core/config';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { COMMON_PAGE_HEADER_ACTIONS } from '@shared/config/common-page-header-actions.config';
import { ICONS } from '@shared/constants';
import {
  EDataType,
  IMetric,
  IMetricGroup,
  IPageHeaderConfig,
} from '@shared/types';
import { BILL_STAGE_FILTER_FIELD } from '../../constants/bill.constants';
import { EBillStageGroup } from '../../types/bill.enum';
import { IBillTotals } from '../../types/bill.interface';

export const BILL_HEADER_ACTION = {
  ADD_PO: 'addPo',
  ADD_JMC: 'addJmc',
} as const;

export function buildBillPageHeaderConfig(): IPageHeaderConfig {
  return {
    title: '',
    subtitle: '',
    showHeaderButton: true,
    showGoBackButton: false,
    showNotificationBell: false,
    showSearch: true,
    searchPlaceholder: 'Search PO, JMC, report, invoice or party',
    headerButtonConfig: [
      {
        ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_1,
        label: 'Add JMC',
        tooltip: 'Add a JMC; a missing PO can be added from its PO list',
        showInEmptyState: true,
        actionName: BILL_HEADER_ACTION.ADD_JMC,
        permission: [APP_PERMISSION.JMC_DOC.ADD],
      },
      {
        ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_2,
        icon: ICONS.COMMON.PLUS,
        label: 'Add PO',
        actionName: BILL_HEADER_ACTION.ADD_PO,
        permission: [APP_PERMISSION.PO_DOC.ADD],
      },
    ],
  };
}

const stageMetric = (
  label: string,
  value: number,
  group: EBillStageGroup | null,
  loading: boolean
): IMetric => ({
  label,
  value,
  valueLoading: loading,
  filter: { [BILL_STAGE_FILTER_FIELD]: group },
});

const amountMetric = (
  label: string,
  value: number,
  loading: boolean
): IMetric => ({
  label,
  value,
  type: EDataType.CURRENCY,
  format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
  valueLoading: loading,
});

/** Step counts filter the list when clicked; the amounts are for reading. */
export function buildBillMetricGroups(
  totals: IBillTotals,
  side: EDocContext,
  loading: boolean
): IMetricGroup[] {
  const isSales = side === EDocContext.SALES;
  const { byGroup } = totals;

  return [
    {
      id: 'bill-steps',
      title: 'Next step',
      icon: ICONS.COMMON.LIST,
      metrics: [
        stageMetric('All', totals.bills, null, loading),
        stageMetric(
          'Documents to add',
          byGroup[EBillStageGroup.TO_DO],
          EBillStageGroup.TO_DO,
          loading
        ),
        stageMetric(
          'Approval pending',
          byGroup[EBillStageGroup.APPROVAL],
          EBillStageGroup.APPROVAL,
          loading
        ),
        stageMetric(
          isSales ? 'Payment due' : 'To pay',
          byGroup[EBillStageGroup.PAYMENT],
          EBillStageGroup.PAYMENT,
          loading
        ),
        stageMetric(
          'Rejected',
          byGroup[EBillStageGroup.REJECTED],
          EBillStageGroup.REJECTED,
          loading
        ),
        stageMetric(
          'Settled',
          byGroup[EBillStageGroup.DONE],
          EBillStageGroup.DONE,
          loading
        ),
      ],
    },
    {
      id: 'bill-amounts',
      title: 'Amounts',
      icon: ICONS.PAYMENT.RECORD,
      metrics: [
        amountMetric('Invoiced', totals.invoiced, loading),
        amountMetric(isSales ? 'Received' : 'Paid', totals.paid, loading),
        amountMetric(
          isSales ? 'Still to receive' : 'Still to pay',
          totals.balance,
          loading
        ),
      ],
    },
  ];
}
