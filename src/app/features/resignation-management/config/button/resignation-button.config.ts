import { ICONS } from '@shared/constants';
import {
  EButtonActionType,
  EButtonSeverity,
  IButtonConfig,
} from '@shared/types';
import { RESIGNATION_TEXT } from '../../constants/resignation.constants';

/** The buttons on the resignation card. */
export const RESIGNATION_CARD_BUTTONS = {
  LETTER: {
    id: EButtonActionType.VIEW,
    label: RESIGNATION_TEXT.CARD.LETTER,
    icon: ICONS.MEDIA.PDF,
    severity: EButtonSeverity.INFO,
  },
  WITHDRAW: {
    id: EButtonActionType.CANCEL,
    label: RESIGNATION_TEXT.CARD.WITHDRAW,
    icon: ICONS.COMMON.UNDO,
    severity: EButtonSeverity.DANGER,
  },
} as const satisfies Record<string, Partial<IButtonConfig>>;
