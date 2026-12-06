import { ValidatorFn, Validators } from '@angular/forms';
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
import { IConditionalValidator } from '@shared/types/form/input-fields-config.interface';
import { IEditPaymentSheetItemPaymentFormDto } from '../../types/payment-sheet.dto';

/** UTR and source account apply unless the line was paid in cash. */
const UNLESS_CASH = (validators: ValidatorFn[]): IConditionalValidator[] => [
  {
    shouldApply: (context: Record<string, unknown>): boolean =>
      !context['isCash'],
    validators,
  },
];

const EDIT_PAYMENT_SHEET_ITEM_PAYMENT_FORM_FIELDS_CONFIG: IFormInputFieldsConfig<IEditPaymentSheetItemPaymentFormDto> =
  {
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
      },
      conditionalValidators: UNLESS_CASH([Validators.required]),
    },
    paidDate: {
      fieldType: EDataType.DATE,
      id: 'paidDate',
      fieldName: 'paidDate',
      label: 'Paid Date',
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
      conditionalValidators: UNLESS_CASH([
        Validators.required,
        Validators.minLength(6),
        Validators.maxLength(32),
      ]),
    },
    remarks: {
      fieldType: EDataType.TEXT_AREA,
      id: 'remarks',
      fieldName: 'remarks',
      label: 'Reason for change',
      placeholder: 'e.g. Wrong UTR was typed while recording the payment',
      validators: [Validators.required],
    },
  };

export const EDIT_PAYMENT_SHEET_ITEM_PAYMENT_FORM_CONFIG: IFormConfig<IEditPaymentSheetItemPaymentFormDto> =
  {
    fields: EDIT_PAYMENT_SHEET_ITEM_PAYMENT_FORM_FIELDS_CONFIG,
  };
