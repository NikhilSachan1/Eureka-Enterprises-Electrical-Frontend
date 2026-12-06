import { CONFIRMATION_DIALOG_CONFIG } from '@shared/config';
import { ICONS } from '@shared/constants';
import { IDialogActionConfig } from '@shared/types';
import { ApplyPayrollRulesComponent } from '../../components/payroll-rules/apply-payroll-rules/apply-payroll-rules.component';

export const DELETE_PAYROLL_RULES_VERSION_DIALOG_CONFIG: IDialogActionConfig = {
  dialogConfig: {
    ...CONFIRMATION_DIALOG_CONFIG,
    header: 'Remove Payroll Rules Version',
    icon: ICONS.ACTIONS.TRASH,
    message:
      'This upcoming version will be removed. The version before it keeps running past its date.',
    labels: {
      actionWord: 'remove',
      singleLabel: 'Remove',
    },
  },
};

export const APPLY_PAYROLL_RULES_DIALOG_CONFIG: IDialogActionConfig = {
  dialogConfig: {
    ...CONFIRMATION_DIALOG_CONFIG,
    header: 'Apply Rules to All Salary Structures',
    icon: ICONS.COMMON.SYNC,
    message:
      'Every active employee gets a revised salary structure from this date: Basic / HRA / Special split again by the Salary Split rule of this version, PF / ESIC / Net / CTC worked out under this version. Employees already matching are left as they are.',
    labels: {
      actionWord: 'apply',
      singleLabel: 'Apply',
    },
  },
  dynamicComponent: ApplyPayrollRulesComponent,
};
