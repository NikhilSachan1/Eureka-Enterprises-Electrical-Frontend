import { Validators } from '@angular/forms';
import { REIMBURSE_EXPENSE_FORM_CONFIG } from '@features/expense-management/config/form/reimburse-expense.config';
import {
  CONFIGURATION_KEYS,
  MODULE_NAMES,
  TEXT_INPUT_ACCEPT_STRIP,
} from '@shared/constants';
import {
  EDataType,
  ETextCase,
  IFormConfig,
  IFormInputFieldsConfig,
} from '@shared/types';
import { IPayPaymentSheetItemFormDto } from '../../types/payment-sheet.dto';

const {
  fields: { paymentMode },
} = REIMBURSE_EXPENSE_FORM_CONFIG;

/** Cash leaves no bank trail: no source account and no UTR. */
export const isCashPaymentMode = (mode: unknown): boolean =>
  String(mode ?? '').toLowerCase() === 'cash';

const PAY_PAYMENT_SHEET_ITEM_FORM_FIELDS_CONFIG: IFormInputFieldsConfig<IPayPaymentSheetItemFormDto> =
  {
    paymentMode,
    paidFromAccount: {
      fieldType: EDataType.SELECT,
      id: 'paidFromAccount',
      fieldName: 'paidFromAccount',
      label: 'Paid From Account',
      selectConfig: {
        dynamicDropdown: {
          moduleName: MODULE_NAMES.COMPANY_BANK_ACCOUNT,
          dropdownName:
            CONFIGURATION_KEYS.COMPANY_BANK_ACCOUNT.COMPANY_BANK_ACCOUNT_LIST,
        },
        showClearButton: true,
      },
      conditionalValidators: [
        {
          dependsOn: 'paymentMode',
          validators: [Validators.required],
          shouldApply: (mode: unknown): boolean => !isCashPaymentMode(mode),
          resetOnFalse: true,
        },
      ],
    },
    paidDate: {
      fieldType: EDataType.DATE,
      id: 'paidDate',
      fieldName: 'paidDate',
      label: 'Paid Date',
      // Any past date (old payments get recorded late); nothing in the future.
      dateConfig: {
        maxDate: new Date(),
        touchUI: false,
      },
      validators: [Validators.required],
    },
    transactionId: {
      fieldType: EDataType.TEXT,
      id: 'transactionId',
      fieldName: 'transactionId',
      label: 'Transaction ID / UTR Number',
      textConfig: {
        textCase: ETextCase.UPPERCASE,
        regex: TEXT_INPUT_ACCEPT_STRIP.ALPHANUMERIC,
        maximumInputLength: 32,
      },
      conditionalValidators: [
        {
          dependsOn: 'paymentMode',
          validators: [
            Validators.required,
            Validators.minLength(6),
            Validators.maxLength(32),
          ],
          shouldApply: (mode: unknown): boolean => !isCashPaymentMode(mode),
          resetOnFalse: true,
        },
      ],
    },
    // Shown (and made mandatory) only when the line's dues were cleared elsewhere.
    confirmAdvance: {
      fieldType: EDataType.CHECKBOX,
      id: 'confirmAdvance',
      fieldName: 'confirmAdvance',
      defaultValue: false,
      checkboxConfig: {
        options: [
          {
            label: 'Yes, pay this as an advance',
            value: 'confirmAdvance',
          },
        ],
        binary: true,
      },
    },
  };

export const PAY_PAYMENT_SHEET_ITEM_FORM_CONFIG: IFormConfig<IPayPaymentSheetItemFormDto> =
  {
    fields: PAY_PAYMENT_SHEET_ITEM_FORM_FIELDS_CONFIG,
  };
