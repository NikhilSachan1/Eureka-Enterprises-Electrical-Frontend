import { Validators } from '@angular/forms';
import { APP_CONFIG } from '@core/config';
import { IEditPayrollPaymentUIFormDto } from '@features/payroll-management/types/payroll.dto';
import { CONFIGURATION_KEYS, MODULE_NAMES } from '@shared/constants';
import { EDataType, IFormConfig, IFormInputFieldsConfig } from '@shared/types';

const EDIT_PAYROLL_PAYMENT_FORM_FIELDS_CONFIG: IFormInputFieldsConfig<IEditPayrollPaymentUIFormDto> =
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
      validators: [Validators.required],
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
      validators: [Validators.required],
    },
    reason: {
      fieldType: EDataType.TEXT_AREA,
      id: 'reason',
      fieldName: 'reason',
      label: 'Reason for change',
      placeholder: 'e.g. Wrong bank was selected while marking paid',
      validators: [Validators.required],
    },
  };

export const EDIT_PAYROLL_PAYMENT_FORM_CONFIG: IFormConfig<IEditPayrollPaymentUIFormDto> =
  {
    fields: EDIT_PAYROLL_PAYMENT_FORM_FIELDS_CONFIG,
  };
