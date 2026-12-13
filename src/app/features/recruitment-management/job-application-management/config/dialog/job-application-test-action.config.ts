import { EButtonActionType, IDialogActionConfig } from '@shared/types';
import {
  APPROVE_CONFIRMATION_DIALOG_CONFIG,
  CANCEL_CONFIRMATION_DIALOG_CONFIG,
  CONFIRMATION_DIALOG_CONFIG,
  REJECT_CONFIRMATION_DIALOG_CONFIG,
} from '@shared/config';
import { ICONS } from '@shared/constants';
import { SendTestJobApplicationComponent } from '../../components/send-test-job-application/send-test-job-application.component';
import { TestActionJobApplicationComponent } from '../../components/test-action-job-application/test-action-job-application.component';

/** Send, pass, fail and cancel an application's MCQ test. */
export const JOB_APPLICATION_TEST_ACTION_CONFIG_MAP: Record<
  string,
  IDialogActionConfig
> = {
  [EButtonActionType.ADD]: {
    dialogConfig: {
      ...CONFIRMATION_DIALOG_CONFIG,
      header: 'Send an MCQ test?',
      message:
        'Set the test up. The candidate gets their own random set of questions.',
      acceptButtonProps: {
        ...CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Send Test',
        icon: ICONS.ACTIONS.SEND,
      },
    },
    dynamicComponent: SendTestJobApplicationComponent,
  },
  [EButtonActionType.APPROVE]: {
    dialogConfig: {
      ...APPROVE_CONFIRMATION_DIALOG_CONFIG,
      header: 'Pass this test?',
      message: 'The candidate sees that they cleared the test.',
      acceptButtonProps: {
        ...APPROVE_CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Mark Passed',
      },
    },
    dynamicComponent: TestActionJobApplicationComponent,
  },
  [EButtonActionType.REJECT]: {
    dialogConfig: {
      ...REJECT_CONFIRMATION_DIALOG_CONFIG,
      header: 'Fail this test?',
      message:
        'The candidate sees that they did not clear the test. Reject the application separately if needed.',
      acceptButtonProps: {
        ...REJECT_CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Mark Failed',
      },
    },
    dynamicComponent: TestActionJobApplicationComponent,
  },
  [EButtonActionType.EDIT]: {
    dialogConfig: {
      ...CONFIRMATION_DIALOG_CONFIG,
      header: 'Change the test result?',
      message:
        'Passed becomes failed, or failed becomes passed. The candidate sees the new result and your reason.',
      acceptButtonProps: {
        ...CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Change Result',
        icon: ICONS.ACTIONS.EDIT,
      },
    },
    dynamicComponent: TestActionJobApplicationComponent,
  },
  [EButtonActionType.CANCEL]: {
    dialogConfig: {
      ...CANCEL_CONFIRMATION_DIALOG_CONFIG,
      header: 'Cancel this test?',
      message:
        'The candidate can no longer take it. You can send a new test afterwards.',
      acceptButtonProps: {
        ...CANCEL_CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Cancel Test',
      },
    },
    dynamicComponent: TestActionJobApplicationComponent,
  },
};
