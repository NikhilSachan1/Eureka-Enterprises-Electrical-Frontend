import {
  APPROVE_CONFIRMATION_DIALOG_CONFIG,
  CANCEL_CONFIRMATION_DIALOG_CONFIG,
  CONFIRMATION_DIALOG_CONFIG,
} from '@shared/config';
import { ICONS } from '@shared/constants';
import {
  EButtonActionType,
  EButtonSeverity,
  IDialogActionConfig,
} from '@shared/types';
import { ActionFinalSettlementComponent } from '../../components/action-final-settlement/action-final-settlement.component';
import { SettleFinalSettlementComponent } from '../../components/settle-final-settlement/settle-final-settlement.component';
import { StartFinalSettlementComponent } from '../../components/start-final-settlement/start-final-settlement.component';
import { EFinalSettlementAction } from '../../types/final-settlement.enum';
import { ISettlementActionDialog } from '../../types/final-settlement.interface';

export const START_FINAL_SETTLEMENT_DIALOG_CONFIG: IDialogActionConfig = {
  dialogConfig: {
    ...CONFIRMATION_DIALOG_CONFIG,
    header: 'Start a settlement',
    message:
      'A draft starts by itself when an exit is recorded. Use this only when it could not, or after cancelling it.',
    acceptButtonProps: {
      ...CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
      label: 'Start Settlement',
      icon: ICONS.ACTIONS.CHECK,
    },
  },
  dynamicComponent: StartFinalSettlementComponent,
};

const settleDialog = (ledgerName: string): ISettlementActionDialog => ({
  actionType: EButtonActionType.PAID,
  dialog: {
    dialogConfig: {
      ...CONFIRMATION_DIALOG_CONFIG,
      header: `Settle the ${ledgerName} ledger?`,
      message:
        'Pay or collect the money first. This entry then brings the ledger to 0.',
      acceptButtonProps: {
        ...CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Settle',
        icon: ICONS.PAYROLL.PAID,
        severity: EButtonSeverity.SUCCESS,
      },
    },
    dynamicComponent: SettleFinalSettlementComponent,
  },
});

const addToExpenseDialog = (
  header: string,
  message: string
): ISettlementActionDialog => ({
  actionType: EButtonActionType.ADD,
  dialog: {
    dialogConfig: {
      ...CONFIRMATION_DIALOG_CONFIG,
      header,
      message: `${message} To undo it, reject the entry in Expenses.`,
      acceptButtonProps: {
        ...CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Add to Expense',
        icon: ICONS.COMMON.PLUS,
      },
    },
    dynamicComponent: ActionFinalSettlementComponent,
  },
});

/** The dialog behind each button, in the list and on the page. */
export const SETTLEMENT_ACTION_DIALOG: Record<
  EFinalSettlementAction,
  ISettlementActionDialog
> = {
  [EFinalSettlementAction.PAYSLIP]: {
    actionType: EButtonActionType.GENERATE,
    dialog: {
      dialogConfig: {
        ...CONFIRMATION_DIALOG_CONFIG,
        header: 'Make the last payslip?',
        message:
          'It is made up to the last working day. Then approve and pay it in Payslips.',
        acceptButtonProps: {
          ...CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
          label: 'Make Payslip',
          icon: ICONS.PAYROLL.WALLET,
        },
      },
      dynamicComponent: ActionFinalSettlementComponent,
    },
  },
  [EFinalSettlementAction.ADD_LEAVE]: addToExpenseDialog(
    'Add the leave encashment?',
    'It becomes an approved expense entry, and the leave balance becomes 0.'
  ),
  [EFinalSettlementAction.ADD_NOTICE]: addToExpenseDialog(
    'Add the notice deduction?',
    'It becomes an approved entry on the expense ledger.'
  ),
  [EFinalSettlementAction.ADD_SALARY_ADJUSTMENT]: addToExpenseDialog(
    'Add the salary correction?',
    'It becomes an approved entry on the expense ledger.'
  ),
  [EFinalSettlementAction.SETTLE_EXPENSE]: settleDialog('expense'),
  [EFinalSettlementAction.SETTLE_FUEL]: settleDialog('fuel'),
  [EFinalSettlementAction.CLOSE]: {
    actionType: EButtonActionType.APPROVE,
    dialog: {
      dialogConfig: {
        ...APPROVE_CONFIRMATION_DIALOG_CONFIG,
        header: 'Close this settlement?',
        message:
          'The employee is archived and can no longer sign in, and the letters are ready. This cannot be undone.',
        acceptButtonProps: {
          ...APPROVE_CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
          label: 'Close Settlement',
        },
      },
      dynamicComponent: ActionFinalSettlementComponent,
    },
  },
  [EFinalSettlementAction.CANCEL]: {
    actionType: EButtonActionType.CANCEL,
    dialog: {
      dialogConfig: {
        ...CANCEL_CONFIRMATION_DIALOG_CONFIG,
        header: 'Cancel this settlement?',
        message:
          'Only this draft goes; the employee still leaves. To keep the employee, cancel the exit in the Resignation List.',
        acceptButtonProps: {
          ...CANCEL_CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
          label: 'Cancel Settlement',
        },
        rejectButtonProps: {
          ...CANCEL_CONFIRMATION_DIALOG_CONFIG.rejectButtonProps,
          label: 'Keep It',
        },
      },
      dynamicComponent: ActionFinalSettlementComponent,
    },
  },
};
