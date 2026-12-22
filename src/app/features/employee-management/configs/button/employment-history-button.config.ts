import { ICONS } from '@shared/constants';
import {
  EButtonActionType,
  EButtonSeverity,
  EButtonVariant,
  IButtonConfig,
} from '@shared/types';
import { EMPLOYMENT_HISTORY_TEXT } from '../../constants';

/** Opens the full and final of one period's exit. */
export const EMPLOYMENT_HISTORY_OPEN_SETTLEMENT_BUTTON: Partial<IButtonConfig> =
  {
    id: EButtonActionType.VIEW,
    label: EMPLOYMENT_HISTORY_TEXT.OPEN_SETTLEMENT,
    icon: ICONS.EMPLOYEE.FINAL_SETTLEMENT,
    severity: EButtonSeverity.INFO,
    variant: EButtonVariant.OUTLINED,
  };
