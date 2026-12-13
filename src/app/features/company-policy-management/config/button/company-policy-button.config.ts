import {
  EButtonActionType,
  EButtonSeverity,
  EButtonSize,
  EButtonVariant,
  IButtonConfig,
} from '@shared/types';
import { ICONS } from '@shared/constants';
import { COMPANY_POLICY_TEXT } from '../../constants/company-policy.constants';

const rowButton = (config: Partial<IButtonConfig>): Partial<IButtonConfig> => ({
  severity: EButtonSeverity.SECONDARY,
  variant: EButtonVariant.OUTLINED,
  size: EButtonSize.SMALL,
  ...config,
});

/** The buttons on each row of the manage page. */
export const COMPANY_POLICY_ROW_BUTTONS = {
  MOVE_UP: rowButton({
    id: EButtonActionType.VIEW,
    icon: ICONS.COMMON.ARROW_UP,
    tooltip: COMPANY_POLICY_TEXT.MANAGE.MOVE_UP,
    variant: EButtonVariant.TEXT,
  }),
  MOVE_DOWN: rowButton({
    id: EButtonActionType.VIEW,
    icon: ICONS.COMMON.ARROW_DOWN,
    tooltip: COMPANY_POLICY_TEXT.MANAGE.MOVE_DOWN,
    variant: EButtonVariant.TEXT,
  }),
  HISTORY: rowButton({
    id: EButtonActionType.VIEW,
    label: COMPANY_POLICY_TEXT.MANAGE.HISTORY,
    icon: ICONS.COMMON.HISTORY,
    severity: EButtonSeverity.INFO,
  }),
  EDIT: rowButton({
    id: EButtonActionType.EDIT,
    label: COMPANY_POLICY_TEXT.MANAGE.EDIT,
    icon: ICONS.ACTIONS.EDIT,
    severity: EButtonSeverity.PRIMARY,
  }),
  HIDE: rowButton({
    id: EButtonActionType.CHANGE_STATUS,
    label: COMPANY_POLICY_TEXT.MANAGE.HIDE,
    icon: ICONS.ACTIONS.BAN,
    severity: EButtonSeverity.WARNING,
  }),
  SHOW: rowButton({
    id: EButtonActionType.CHANGE_STATUS,
    label: COMPANY_POLICY_TEXT.MANAGE.SHOW,
    icon: ICONS.ACTIONS.EYE,
    severity: EButtonSeverity.SUCCESS,
  }),
  DELETE: rowButton({
    id: EButtonActionType.DELETE,
    label: COMPANY_POLICY_TEXT.MANAGE.DELETE,
    icon: ICONS.ACTIONS.TRASH,
    severity: EButtonSeverity.DANGER,
  }),
} as const;
