import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { ICONS } from '@shared/constants';
import {
  EButtonActionType,
  EButtonSeverity,
  IButtonConfig,
} from '@shared/types';
import { FINAL_SETTLEMENT_TEXT } from '../../constants/final-settlement.constants';
import { SETTLEMENT_PAGE_TEXT } from '../../constants/final-settlement-page.constants';
import {
  EFinalSettlementAction,
  ESettlementDocument,
} from '../../types/final-settlement.enum';
import {
  ISettlementActionButton,
  ISettlementDocumentButton,
} from '../../types/final-settlement.interface';

const PDF_BUTTON = {
  id: EButtonActionType.VIEW,
  icon: ICONS.MEDIA.PDF,
  severity: EButtonSeverity.INFO,
} as const;

/** The PDF of a closed settlement. */
export const SETTLEMENT_DOCUMENT_BUTTONS: ISettlementDocumentButton[] = [
  {
    document: ESettlementDocument.RELIEVING_LETTER,
    button: {
      ...PDF_BUTTON,
      label: FINAL_SETTLEMENT_TEXT.DOCUMENTS.RELIEVING_LETTER,
    },
  },
];

export const SETTLEMENT_PAGE_BUTTONS = {
  RETRY: {
    id: EButtonActionType.RESET,
    label: SETTLEMENT_PAGE_TEXT.RETRY,
    icon: ICONS.COMMON.REFRESH,
    severity: EButtonSeverity.INFO,
  },
};

const { MANAGE, PAY, CLOSE } = APP_PERMISSION.FINAL_SETTLEMENT;

const ADD_TO_EXPENSE: Partial<IButtonConfig> = {
  id: EButtonActionType.ADD,
  label: 'Add to Expense',
  icon: ICONS.COMMON.PLUS,
  severity: EButtonSeverity.PRIMARY,
  permission: [PAY],
};

const ACTION_BUTTON: Record<EFinalSettlementAction, Partial<IButtonConfig>> = {
  [EFinalSettlementAction.PAYSLIP]: {
    id: EButtonActionType.GENERATE,
    label: 'Make Payslip',
    icon: ICONS.PAYROLL.WALLET,
    severity: EButtonSeverity.PRIMARY,
    permission: [APP_PERMISSION.PAYROLL.GENERATE],
  },
  [EFinalSettlementAction.ADD_LEAVE]: ADD_TO_EXPENSE,
  [EFinalSettlementAction.ADD_NOTICE]: ADD_TO_EXPENSE,
  [EFinalSettlementAction.ADD_SALARY_ADJUSTMENT]: ADD_TO_EXPENSE,
  [EFinalSettlementAction.SETTLE_EXPENSE]: {
    id: EButtonActionType.PAID,
    label: 'Settle Expenses',
    icon: ICONS.PAYMENT.RECORD,
    severity: EButtonSeverity.PRIMARY,
    permission: [PAY],
  },
  [EFinalSettlementAction.SETTLE_FUEL]: {
    id: EButtonActionType.PAID,
    label: 'Settle Fuel',
    icon: ICONS.PAYMENT.RECORD,
    severity: EButtonSeverity.PRIMARY,
    permission: [PAY],
  },
  [EFinalSettlementAction.CLOSE]: {
    id: EButtonActionType.APPROVE,
    label: 'Close Settlement',
    icon: ICONS.ACTIONS.CHECK,
    severity: EButtonSeverity.SUCCESS,
    permission: [CLOSE],
  },
  [EFinalSettlementAction.CANCEL]: {
    id: EButtonActionType.CANCEL,
    label: 'Cancel Settlement',
    icon: ICONS.ACTIONS.BAN,
    severity: EButtonSeverity.DANGER,
    permission: [MANAGE],
  },
};

/** Disabled with the reason when it cannot be used. */
export const toSettlementActionButton = (
  action: EFinalSettlementAction,
  reason: string | undefined
): ISettlementActionButton => ({
  action,
  button: {
    ...ACTION_BUTTON[action],
    disabled: !!reason,
    disabledTooltip: reason,
  },
});
