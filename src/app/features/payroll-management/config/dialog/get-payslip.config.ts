import {
  EButtonActionType,
  EButtonSeverity,
  EDialogSize,
  IDialogActionConfig,
} from '@shared/types';
import { CONFIRMATION_DIALOG_CONFIG } from '@shared/config';
import { ICONS } from '@shared/constants';
import { DownloadBankReportComponent } from '@features/payroll-management/components/download-bank-report/download-bank-report.component';
import { EditPayslipComponent } from '@features/payroll-management/components/edit-payslip/edit-payslip.component';
import { EditPayrollPaymentComponent } from '@features/payroll-management/components/edit-payroll-payment/edit-payroll-payment.component';
import { ActionPayrollComponent } from '@features/payroll-management/components/action-payroll/action-payroll.component';
import { GeneratePayrollComponent } from '@features/payroll-management/components/generate-payroll/generate-payroll.component';

export const PAYROLL_ACTION_CONFIG_MAP: Record<string, IDialogActionConfig> = {
  [EButtonActionType.EDIT]: {
    dynamicComponent: EditPayslipComponent,
    dialogConfig: {
      header: 'Edit payslip',
      message:
        'Change the amounts of this draft payslip. Totals update as you type.',
      size: EDialogSize.LARGE,
    },
  },
  [EButtonActionType.PAID]: {
    dynamicComponent: ActionPayrollComponent,
    dialogConfig: {
      header: 'Mark payslip as paid',
      message:
        'Record this payslip as paid? Make sure amounts and period are correct.',
    },
  },
  [EButtonActionType.EDIT_PAYMENT]: {
    dynamicComponent: EditPayrollPaymentComponent,
    dialogConfig: {
      ...CONFIRMATION_DIALOG_CONFIG,
      header: 'Change payment details',
      message:
        'Correct the bank the salary was paid from and the date it was paid on. Amounts and status stay as they are; the change is saved in the activity timeline.',
      icon: ICONS.BANK.ACCOUNT,
      acceptButtonProps: {
        label: 'Save changes',
        id: EButtonActionType.SUBMIT,
        icon: ICONS.BANK.ACCOUNT,
        severity: EButtonSeverity.PRIMARY,
      },
    },
  },
  [EButtonActionType.CANCEL]: {
    dynamicComponent: ActionPayrollComponent,
    dialogConfig: {
      header: 'Cancel payslip',
      message:
        'Cancel this payslip? It will no longer be active in the workflow.',
    },
  },
  [EButtonActionType.APPROVE]: {
    dynamicComponent: ActionPayrollComponent,
    dialogConfig: {
      header: 'Approve payslip',
      message: 'Approve this payslip for processing?',
    },
  },
  [EButtonActionType.DOWNLOAD]: {
    dynamicComponent: DownloadBankReportComponent,
    dialogConfig: {
      ...CONFIRMATION_DIALOG_CONFIG,
      header: 'Salary bank report',
      message:
        'Salary transfer letter for the bank: every approved or paid payslip of the month with the account number, IFSC and amount, and the total.',
      icon: ICONS.COMMON.DOWNLOAD,
      acceptButtonProps: {
        label: 'Create PDF',
        id: EButtonActionType.SUBMIT,
        icon: ICONS.COMMON.DOWNLOAD,
        severity: EButtonSeverity.PRIMARY,
      },
    },
  },
  [EButtonActionType.GENERATE]: {
    dynamicComponent: GeneratePayrollComponent,
    dialogConfig: {
      header: 'Generate payroll',
      message:
        'Run payroll generation for the selected period? This may take a moment.',
    },
  },
};
