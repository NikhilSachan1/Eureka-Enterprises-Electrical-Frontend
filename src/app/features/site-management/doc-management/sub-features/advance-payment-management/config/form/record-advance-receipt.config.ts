import { Validators } from '@angular/forms';
import { APP_CONFIG } from '@core/config';
import { CONFIGURATION_KEYS, MODULE_NAMES } from '@shared/constants';
import {
  EDataType,
  EInputNumberMode,
  IFormConfig,
  IFormInputFieldsConfig,
} from '@shared/types';
import { IRecordAdvanceReceiptUIFormDto } from '../../types/advance-payment.interface';

const getReceiptFieldsConfig =
  (): IFormInputFieldsConfig<IRecordAdvanceReceiptUIFormDto> => ({
    transferDate: {
      fieldType: EDataType.DATE,
      id: 'transferDate',
      fieldName: 'transferDate',
      label: 'Received Date',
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
      label: 'Amount Received',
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
      validators: [Validators.required],
    },
    receivedInAccount: {
      fieldType: EDataType.SELECT,
      id: 'receivedInAccount',
      fieldName: 'receivedInAccount',
      label: 'Received In Account',
      selectConfig: {
        dynamicDropdown: {
          moduleName: MODULE_NAMES.COMPANY_BANK_ACCOUNT,
          dropdownName:
            CONFIGURATION_KEYS.COMPANY_BANK_ACCOUNT.COMPANY_BANK_ACCOUNT_LIST,
        },
        showClearButton: true,
      },
      validators: [Validators.required],
    },
    proofAttachment: {
      fieldType: EDataType.ATTACHMENTS,
      id: 'proofAttachment',
      fieldName: 'proofAttachment',
      label: 'Proof (bank statement)',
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
      label: 'Remarks',
    },
  });

/** Built on open, so the latest allowed date is today and not the day the app was loaded. */
export const getRecordAdvanceReceiptFormConfig =
  (): IFormConfig<IRecordAdvanceReceiptUIFormDto> => ({
    fields: getReceiptFieldsConfig(),
  });
