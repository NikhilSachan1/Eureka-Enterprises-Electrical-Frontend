import { LOGIN_AS_DIALOG_ACTION } from '@features/auth-management/config/impersonate.config';
import { RejoinEmployeeComponent } from '@features/employee-management/components/rejoin-employee/rejoin-employee.component';
import { DeleteEmployeeComponent } from '@features/employee-management/components/delete-employee/delete-employee.component';
import { ResetPasswordEmployeeComponent } from '../../components/reset-password-employee/reset-password-employee.component';
import { SendPasswordLinkEmployeeComponent } from '@features/employee-management/components/send-password-link-employee/send-password-link-employee.component';
import { DELETE_CONFIRMATION_DIALOG_CONFIG } from '@shared/config';
import { EButtonActionType, IDialogActionConfig } from '@shared/types';

export const EMPLOYEE_ACTION_CONFIG_MAP: Record<string, IDialogActionConfig> = {
  [EButtonActionType.DELETE]: {
    dialogConfig: DELETE_CONFIRMATION_DIALOG_CONFIG,
    dynamicComponent: DeleteEmployeeComponent,
  },
  [EButtonActionType.SEND_PASSWORD_LINK]: {
    dialogConfig: {
      header: 'Send password setup link',
      message:
        'Send a password setup link to this employee? They will get instructions by email.',
    },
    dynamicComponent: SendPasswordLinkEmployeeComponent,
  },
  [EButtonActionType.RESET_PASSWORD]: {
    dialogConfig: {
      header: 'Reset employee password',
      message:
        'Set a new password for this employee? They will use it the next time they sign in.',
    },
    dynamicComponent: ResetPasswordEmployeeComponent,
  },
  [EButtonActionType.LOGIN_AS]: LOGIN_AS_DIALOG_ACTION,
  [EButtonActionType.CHANGE_STATUS]: {
    dialogConfig: {
      header: 'Rejoin employee',
      message:
        'Bring this employee back to the company from a new joining date?',
    },
    dynamicComponent: RejoinEmployeeComponent,
  },
};
