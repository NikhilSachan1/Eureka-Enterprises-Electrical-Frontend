import { Validators } from '@angular/forms';
import { APP_CONFIG } from '@core/config';
import { CONFIGURATION_KEYS, MODULE_NAMES } from '@shared/constants';
import {
  EDataType,
  EInputNumberMode,
  IFormConfig,
  IFormInputFieldsConfig,
  IOptionDropdown,
} from '@shared/types';
import { ICloseAdvanceBalanceUIFormDto } from '../../types/advance-payment.interface';
import { EAdvanceClosureType } from '../../types/advance-payment.enum';

const isRefund = (type: unknown): boolean =>
  type === EAdvanceClosureType.REFUND;

/**
 * `closureOptions`: Refund / Loss (Retained on a contractor advance), limited to what the user is
 * allowed to record. `isContractor`: the refund goes out of our account instead of coming in.
 */
const closeAdvanceBalanceFormFieldsConfig = (
  closureOptions: IOptionDropdown[],
  isContractor: boolean
): IFormInputFieldsConfig<ICloseAdvanceBalanceUIFormDto> => ({
  closureType: {
    fieldType: EDataType.SELECT,
    id: 'closureType',
    fieldName: 'closureType',
    label: 'How is the balance closed?',
    selectConfig: {
      optionsDropdown: closureOptions,
    },
    validators: [Validators.required],
  },
  closureDate: {
    fieldType: EDataType.DATE,
    id: 'closureDate',
    fieldName: 'closureDate',
    label: 'Date',
    dateConfig: {
      maxDate: new Date(),
      touchUI: false,
    },
    validators: [Validators.required],
  },
  amount: {
    fieldType: EDataType.NUMBER,
    id: 'amount',
    fieldName: 'amount',
    label: 'Amount',
    numberConfig: {
      mode: EInputNumberMode.Currency,
      currency: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
      minimumBoundaryValue: 0.01,
    },
    validators: [Validators.required, Validators.min(0.01)],
  },
  utrNumber: {
    fieldType: EDataType.TEXT,
    id: 'utrNumber',
    fieldName: 'utrNumber',
    label: 'UTR / Reference No.',
    conditionalValidators: [
      {
        dependsOn: 'closureType',
        shouldApply: isRefund,
        validators: [Validators.required],
        resetOnFalse: true,
      },
    ],
  },
  receivedInAccount: {
    fieldType: EDataType.SELECT,
    id: 'receivedInAccount',
    fieldName: 'receivedInAccount',
    label: isContractor ? 'Paid From Account' : 'Received In Account',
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
        dependsOn: 'closureType',
        shouldApply: isRefund,
        validators: [Validators.required],
        resetOnFalse: true,
      },
    ],
  },
  proofAttachment: {
    fieldType: EDataType.ATTACHMENTS,
    id: 'proofAttachment',
    fieldName: 'proofAttachment',
    label: 'Proof (bank statement / approval note)',
    fileConfig: {
      fileLimit: 1,
      acceptFileTypes: [
        ...APP_CONFIG.MEDIA_CONFIG.IMAGE,
        ...APP_CONFIG.MEDIA_CONFIG.PDF,
      ],
    },
  },
  remarks: {
    fieldType: EDataType.TEXT_AREA,
    id: 'remarks',
    fieldName: 'remarks',
    label: 'Remarks / reason',
    conditionalValidators: [
      {
        dependsOn: 'closureType',
        shouldApply: (type: unknown): boolean =>
          type === EAdvanceClosureType.LOSS,
        validators: [Validators.required],
      },
    ],
  },
});

export const getCloseAdvanceBalanceFormConfig = (
  closureOptions: IOptionDropdown[],
  isContractor = false
): IFormConfig<ICloseAdvanceBalanceUIFormDto> => ({
  fields: closeAdvanceBalanceFormFieldsConfig(closureOptions, isContractor),
});
