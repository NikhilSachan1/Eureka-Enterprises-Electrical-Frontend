import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { COMMON_PAGE_HEADER_ACTIONS } from '@shared/config/common-page-header-actions.config';
import { ICONS } from '@shared/constants';
import { IPageHeaderConfig } from '@shared/types';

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
    searchPlaceholder: 'Search PO, advance, JMC, report, invoice or party',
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
