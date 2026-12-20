import { EmployeeIdCardDialogComponent } from '@features/employee-management/components/employee-id-card-dialog/employee-id-card-dialog.component';
import { ICONS } from '@shared/constants';
import { EButtonSeverity, IDialogActionConfig } from '@shared/types';

export const EMPLOYEE_ID_CARD_DIALOG_CONFIG: IDialogActionConfig = {
  dialogConfig: {
    header: 'Digital ID Card',
    message:
      'Anyone who scans the QR code can check that this person works here. They do not see the date of birth or blood group.',
    acceptButtonProps: {
      label: 'Download',
      icon: ICONS.COMMON.DOWNLOAD,
      severity: EButtonSeverity.PRIMARY,
    },
    rejectButtonProps: {
      label: 'Close',
      icon: ICONS.ACTIONS.TIMES,
      severity: EButtonSeverity.DANGER,
    },
  },
  dynamicComponent: EmployeeIdCardDialogComponent,
};
