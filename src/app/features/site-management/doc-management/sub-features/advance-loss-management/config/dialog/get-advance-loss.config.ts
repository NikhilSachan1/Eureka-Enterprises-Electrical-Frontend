import { EButtonActionType, IDialogActionConfig } from '@shared/types';
import {
  APPROVE_CONFIRMATION_DIALOG_CONFIG,
  DELETE_CONFIRMATION_DIALOG_CONFIG,
  REJECT_CONFIRMATION_DIALOG_CONFIG,
} from '@shared/config';
import { ApproveAdvanceLossComponent } from '../../components/approve-advance-loss/approve-advance-loss.component';
import { RejectAdvanceLossComponent } from '../../components/reject-advance-loss/reject-advance-loss.component';
import { DeleteAdvanceLossComponent } from '../../components/delete-advance-loss/delete-advance-loss.component';

export const ADVANCE_LOSS_ACTION_CONFIG_MAP: Record<
  string,
  IDialogActionConfig
> = {
  [EButtonActionType.APPROVE]: {
    dialogConfig: APPROVE_CONFIRMATION_DIALOG_CONFIG,
    dynamicComponent: ApproveAdvanceLossComponent,
  },
  [EButtonActionType.REJECT]: {
    dialogConfig: REJECT_CONFIRMATION_DIALOG_CONFIG,
    dynamicComponent: RejectAdvanceLossComponent,
  },
  [EButtonActionType.DELETE]: {
    dialogConfig: DELETE_CONFIRMATION_DIALOG_CONFIG,
    dynamicComponent: DeleteAdvanceLossComponent,
  },
};
