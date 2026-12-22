import {
  CANCEL_CONFIRMATION_DIALOG_CONFIG,
  CONFIRMATION_DIALOG_CONFIG,
  REJECT_CONFIRMATION_DIALOG_CONFIG,
} from '@shared/config';
import { ICONS } from '@shared/constants';
import { EButtonSeverity, IDialogActionConfig } from '@shared/types';
import { ReasonResignationComponent } from '../../components/reason-resignation/reason-resignation.component';
import { RecordResignationComponent } from '../../components/record-resignation/record-resignation.component';
import { TerminateEmployeeComponent } from '../../components/terminate-employee/terminate-employee.component';
import { TermsResignationComponent } from '../../components/terms-resignation/terms-resignation.component';
import {
  EResignationHeaderAction,
  EResignationReasonAction,
  EResignationTermsAction,
} from '../../types/resignation.enum';

export const RESIGNATION_HEADER_DIALOG_CONFIG: Record<
  EResignationHeaderAction,
  IDialogActionConfig
> = {
  [EResignationHeaderAction.RECORD]: {
    dialogConfig: {
      ...CONFIRMATION_DIALOG_CONFIG,
      header: 'Add a resignation',
      message:
        'For an employee who resigned on paper, by email or in person. The employee is told. Accept it from the list to fix the last working day.',
      acceptButtonProps: {
        ...CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Add Resignation',
        icon: ICONS.ACTIONS.CHECK,
      },
    },
    dynamicComponent: RecordResignationComponent,
  },
  [EResignationHeaderAction.TERMINATE]: {
    dialogConfig: {
      ...CONFIRMATION_DIALOG_CONFIG,
      header: 'Terminate an employee',
      message:
        'This fixes the last working day and starts the settlement draft. The employee sees it, with the reason, on My Resignation. Cancel it from the list to undo it.',
      acceptButtonProps: {
        ...CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Terminate Employee',
        icon: ICONS.EMPLOYEE.TERMINATE,
        severity: EButtonSeverity.DANGER,
      },
    },
    dynamicComponent: TerminateEmployeeComponent,
  },
};

export const RESIGNATION_TERMS_DIALOG_CONFIG: Record<
  EResignationTermsAction,
  IDialogActionConfig
> = {
  [EResignationTermsAction.ACCEPT]: {
    dialogConfig: {
      ...CONFIRMATION_DIALOG_CONFIG,
      header: 'Accept this resignation?',
      message:
        'This fixes the last working day. The employee is told and can open the acceptance letter, and the settlement draft is made.',
      acceptButtonProps: {
        ...CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Accept Resignation',
        icon: ICONS.ACTIONS.CHECK,
        severity: EButtonSeverity.SUCCESS,
      },
    },
    dynamicComponent: TermsResignationComponent,
  },
  [EResignationTermsAction.CHANGE]: {
    dialogConfig: {
      ...CONFIRMATION_DIALOG_CONFIG,
      header: 'Change the exit details?',
      message:
        'The settlement draft is calculated again. After a resignation, the employee is told and gets a new acceptance letter.',
      acceptButtonProps: {
        ...CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Save Changes',
        icon: ICONS.ACTIONS.CHECK,
      },
    },
    dynamicComponent: TermsResignationComponent,
  },
};

export const RESIGNATION_REASON_DIALOG_CONFIG: Record<
  EResignationReasonAction,
  IDialogActionConfig
> = {
  [EResignationReasonAction.REJECT]: {
    dialogConfig: {
      ...REJECT_CONFIRMATION_DIALOG_CONFIG,
      header: 'Reject this resignation?',
      message:
        'The employee stays, sees your reason and can resign again later.',
      acceptButtonProps: {
        ...REJECT_CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Reject Resignation',
      },
    },
    dynamicComponent: ReasonResignationComponent,
  },
  [EResignationReasonAction.CANCEL]: {
    dialogConfig: {
      ...CANCEL_CONFIRMATION_DIALOG_CONFIG,
      header: 'Cancel this exit?',
      message:
        'The employee stays: the last working day is removed, the settlement draft is cancelled and an acceptance letter is no longer valid.',
      acceptButtonProps: {
        ...CANCEL_CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Cancel Exit',
      },
      rejectButtonProps: {
        ...CANCEL_CONFIRMATION_DIALOG_CONFIG.rejectButtonProps,
        label: 'Keep It',
      },
    },
    dynamicComponent: ReasonResignationComponent,
  },
  [EResignationReasonAction.WITHDRAW]: {
    dialogConfig: {
      ...CANCEL_CONFIRMATION_DIALOG_CONFIG,
      header: 'Withdraw your resignation?',
      message: 'You continue in your job. You can resign again later.',
      acceptButtonProps: {
        ...CANCEL_CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Withdraw Resignation',
      },
      rejectButtonProps: {
        ...CANCEL_CONFIRMATION_DIALOG_CONFIG.rejectButtonProps,
        label: 'Keep It',
      },
    },
    dynamicComponent: ReasonResignationComponent,
  },
};
