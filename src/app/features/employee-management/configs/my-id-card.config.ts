import { ICONS } from '@shared/constants';
import {
  EButtonActionType,
  EButtonSeverity,
  IPageHeaderButtonConfig,
  IPageHeaderConfig,
} from '@shared/types';

export const MY_ID_CARD_PAGE_HEADER: IPageHeaderConfig = {
  title: 'My ID Card',
  subtitle: 'Your digital employee ID card',
  showHeaderButton: true,
};

export const MY_ID_CARD_DOWNLOAD_BUTTON: IPageHeaderButtonConfig = {
  id: EButtonActionType.DOWNLOAD,
  label: 'Download',
  icon: ICONS.COMMON.DOWNLOAD,
  severity: EButtonSeverity.PRIMARY,
};
