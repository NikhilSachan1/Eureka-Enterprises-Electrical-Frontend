import { Validators } from '@angular/forms';
import { IActionPayrollUIFormDto } from '@features/payroll-management/types/payroll.dto';
import {
  EButtonActionType,
  EDataType,
  IFormConfig,
  IFormInputFieldsConfig,
} from '@shared/types';
import { APP_CONFIG } from '@core/config';
import { CONFIGURATION_KEYS, MODULE_NAMES } from '@shared/constants';

/** Required only when marking payslips paid. */
const REQUIRED_WHEN_PAID = [
  {
    shouldApply: (context: Record<string, unknown>): boolean =>
      context['actionType'] === EButtonActionType.PAID,
    validators: [Validators.required],
  },
];

const ACTION_PAYROLL_FORM_FIELDS_CONFIG: IFormInputFieldsConfig<IActionPayrollUIFormDto> =
  {
    paidFromAccount: {
      fieldType: EDataType.SELECT,
      id: 'paidFromAccount',
      fieldName: 'paidFromAccount',
      label: 'Paid from bank',
      selectConfig: {
        dynamicDropdown: {
          moduleName: MODULE_NAMES.COMPANY_BANK_ACCOUNT,
          dropdownName:
            CONFIGURATION_KEYS.COMPANY_BANK_ACCOUNT.COMPANY_BANK_ACCOUNT_LIST,
        },
      },
      conditionalValidators: REQUIRED_WHEN_PAID,
    },
    paidOn: {
      fieldType: EDataType.DATE,
      id: 'paidOn',
      fieldName: 'paidOn',
      label: 'Paid on',
      dateConfig: {
        dateFormat: APP_CONFIG.DATE_FORMATS.DEFAULT_CALENDAR,
        maxDate: new Date(),
      },
      conditionalValidators: REQUIRED_WHEN_PAID,
    },
    comment: {
      fieldType: EDataType.TEXT_AREA,
      id: 'comment',
      fieldName: 'comment',
      label: 'Comment',
      conditionalValidators: [
        {
          shouldApply: (context): boolean => {
            const { actionType } = context;
            return actionType === EButtonActionType.CANCEL;
          },
          validators: [Validators.required],
        },
      ],
    },
  };

export const ACTION_PAYROLL_FORM_CONFIG: IFormConfig<IActionPayrollUIFormDto> =
  {
    fields: ACTION_PAYROLL_FORM_FIELDS_CONFIG,
  };
