import { Validators } from '@angular/forms';
import { APP_CONFIG } from '@core/config';
import { CONFIGURATION_KEYS, MODULE_NAMES } from '@shared/constants';
import { EDataType, IFormConfig, IOptionDropdown } from '@shared/types';
import { toDate } from '@features/resignation-management/utils/resignation.util';
import {
  FINAL_SETTLEMENT_LIMITS,
  FINAL_SETTLEMENT_TEXT,
} from '../../constants/final-settlement.constants';
import { EFinalSettlementAction } from '../../types/final-settlement.enum';
import {
  IActionFinalSettlementForm,
  ISettleLedgerForm,
  IStartFinalSettlementForm,
} from '../../types/final-settlement.interface';

const { FORM } = FINAL_SETTLEMENT_TEXT;
const { DEFAULT_CALENDAR: dateFormat } = APP_CONFIG.DATE_FORMATS;
const noteLength = Validators.maxLength(
  FINAL_SETTLEMENT_LIMITS.NOTE_MAX_LENGTH
);

/** An employee who already has a last working day. */
export const buildStartFinalSettlementFormConfig = (
  options: IOptionDropdown[]
): IFormConfig<IStartFinalSettlementForm> => ({
  fields: {
    userId: {
      fieldType: EDataType.SELECT,
      id: 'settlementEmployee',
      fieldName: 'userId',
      label: FORM.EMPLOYEE,
      selectConfig: {
        optionsDropdown: options,
        haveFilter: true,
        emptyMessage: FORM.NO_LEAVING,
      },
      validators: [Validators.required],
    },
  },
});

/** Cancelling needs a reason; the note on closing is optional. */
export const buildActionFinalSettlementFormConfig = (
  action: EFinalSettlementAction
): IFormConfig<IActionFinalSettlementForm> => {
  const isCancel = action === EFinalSettlementAction.CANCEL;
  return {
    fields: {
      note: {
        fieldType: EDataType.TEXT_AREA,
        id: 'settlementNote',
        fieldName: 'note',
        label: isCancel ? FORM.CANCEL_REASON : FORM.NOTE,
        validators: isCancel ? [Validators.required, noteLength] : [noteLength],
      },
    },
  };
};

/** The company pays, or receives when the employee owes. */
export const buildSettleLedgerFormConfig = (
  lastWorkingDate: string,
  isReceived: boolean
): IFormConfig<ISettleLedgerForm> => {
  return {
    fields: {
      paidFromAccount: {
        fieldType: EDataType.SELECT,
        id: 'settlementAccount',
        fieldName: 'paidFromAccount',
        label: isReceived ? FORM.RECEIVED_IN : FORM.PAID_FROM,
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
        id: 'settlementPaidOn',
        fieldName: 'paidOn',
        label: isReceived ? FORM.RECEIVED_ON : FORM.PAID_ON,
        dateConfig: {
          dateFormat,
          minDate: toDate(lastWorkingDate),
          maxDate: new Date(),
        },
        validators: [Validators.required],
      },
      note: {
        fieldType: EDataType.TEXT_AREA,
        id: 'settlementPaymentNote',
        fieldName: 'note',
        label: FORM.NOTE,
        validators: [noteLength],
      },
    },
  };
};
