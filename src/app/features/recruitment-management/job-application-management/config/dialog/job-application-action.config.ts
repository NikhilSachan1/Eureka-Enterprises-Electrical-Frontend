import { EButtonActionType, IDialogActionConfig } from '@shared/types';
import {
  APPROVE_CONFIRMATION_DIALOG_CONFIG,
  CONFIRMATION_DIALOG_CONFIG,
  REJECT_CONFIRMATION_DIALOG_CONFIG,
} from '@shared/config';
import { ICONS } from '@shared/constants';
import { ChangeStatusJobApplicationComponent } from '../../components/change-status-job-application/change-status-job-application.component';

/** One dialog per move; the body asks for a note (required when rejecting). */
export const JOB_APPLICATION_ACTION_CONFIG_MAP: Record<
  string,
  IDialogActionConfig
> = {
  [EButtonActionType.UNLOCK]: {
    dialogConfig: {
      ...CONFIRMATION_DIALOG_CONFIG,
      header: 'Reopen this application?',
      message:
        'It goes back to the stage it was rejected from. The candidate sees it is active again, with your reason.',
      acceptButtonProps: {
        ...CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Reopen',
        icon: ICONS.COMMON.UNDO,
      },
    },
    dynamicComponent: ChangeStatusJobApplicationComponent,
  },
  [EButtonActionType.CHANGE_STATUS]: {
    dialogConfig: {
      ...CONFIRMATION_DIALOG_CONFIG,
      header: 'Mark as in review?',
      message: 'The candidate sees "In review" in My applications.',
      acceptButtonProps: {
        ...CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Mark In Review',
        icon: ICONS.COMMON.VIEW,
      },
    },
    dynamicComponent: ChangeStatusJobApplicationComponent,
  },
  [EButtonActionType.APPROVE]: {
    dialogConfig: {
      ...APPROVE_CONFIRMATION_DIALOG_CONFIG,
      header: 'Shortlist this candidate?',
      message:
        'The candidate sees "Shortlisted". The test and interview come next.',
      acceptButtonProps: {
        ...APPROVE_CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Shortlist',
      },
    },
    dynamicComponent: ChangeStatusJobApplicationComponent,
  },
  [EButtonActionType.REJECT]: {
    dialogConfig: {
      ...REJECT_CONFIRMATION_DIALOG_CONFIG,
      header: 'Reject this application?',
      message:
        'The candidate sees "Not selected". Add a reason for the history.',
    },
    dynamicComponent: ChangeStatusJobApplicationComponent,
  },
};
