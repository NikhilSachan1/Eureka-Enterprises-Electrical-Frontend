import { IDialogActionConfig } from '@shared/types';
import {
  APPROVE_CONFIRMATION_DIALOG_CONFIG,
  CONFIRMATION_DIALOG_CONFIG,
} from '@shared/config';
import { ICONS } from '@shared/constants';
import { JoiningActionJobApplicationComponent } from '../../components/joining-action-job-application/joining-action-job-application.component';
import { EJobApplicationJoiningAction } from '../../types/job-application.enum';

/** Release the appointment letter and mark the joining; preview and view open the gallery instead. */
export const JOB_APPLICATION_JOINING_ACTION_CONFIG_MAP: Partial<
  Record<EJobApplicationJoiningAction, IDialogActionConfig>
> = {
  [EJobApplicationJoiningAction.SEND]: {
    dialogConfig: {
      ...CONFIRMATION_DIALOG_CONFIG,
      header: 'Release the appointment letter?',
      message:
        'The candidate sees the letter, its salary annexure and the company policies on their careers page, and accepts it there.',
      acceptButtonProps: {
        ...CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Release Letter',
        icon: ICONS.ACTIONS.SEND,
      },
    },
    dynamicComponent: JoiningActionJobApplicationComponent,
  },
  [EJobApplicationJoiningAction.MARK_JOINED]: {
    dialogConfig: {
      ...APPROVE_CONFIRMATION_DIALOG_CONFIG,
      header: 'Mark the candidate as joined?',
      message:
        "This creates the employee with the offer's designation, joining date and salary, files their documents and the accepted letter, and marks the application Hired. It cannot be undone here.",
      acceptButtonProps: {
        ...APPROVE_CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Confirm Joining',
      },
    },
    dynamicComponent: JoiningActionJobApplicationComponent,
  },
};
