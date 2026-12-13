import { EButtonActionType, IDialogActionConfig } from '@shared/types';
import { DELETE_CONFIRMATION_DIALOG_CONFIG } from '@shared/config';
import { DeleteJobOpeningComponent } from '../../components/delete-job-opening/delete-job-opening.component';
import { ChangeStatusJobOpeningComponent } from '../../components/change-status-job-opening/change-status-job-opening.component';

export const JOB_OPENING_ACTION_CONFIG_MAP: Record<
  string,
  IDialogActionConfig
> = {
  [EButtonActionType.DELETE]: {
    dialogConfig: DELETE_CONFIRMATION_DIALOG_CONFIG,
    dynamicComponent: DeleteJobOpeningComponent,
  },
  [EButtonActionType.CHANGE_STATUS]: {
    dialogConfig: {
      header: 'Change job opening status',
      message:
        'Open jobs show on the careers page; closed and draft jobs do not. Review the change below.',
    },
    dynamicComponent: ChangeStatusJobOpeningComponent,
  },
};
