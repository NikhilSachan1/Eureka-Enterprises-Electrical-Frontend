import { Validators } from '@angular/forms';
import { TEXT_INPUT_ACCEPT_STRIP } from '@shared/constants';
import {
  EDataType,
  ETextCase,
  IFormConfig,
  IOptionDropdown,
} from '@shared/types';
import {
  CAREER_ID_LENGTHS,
  CAREER_PROFILE_LIMITS,
} from '../../constants/career-profile.constants';
import { ICandidateBankFormDto } from '../../types/candidate-profile.dto';

/** The salary account, field for field like add-employee. The bank list is passed in. */
export const buildCandidateBankFormConfig = (
  banks: IOptionDropdown[]
): IFormConfig<ICandidateBankFormDto> => ({
  fields: {
    bankName: {
      fieldType: EDataType.SELECT,
      id: 'career-bank-bank',
      fieldName: 'bankName',
      label: 'Bank Name',
      selectConfig: { optionsDropdown: banks, haveFilter: true },
      validators: [Validators.required],
    },
    accountNumber: {
      fieldType: EDataType.TEXT,
      id: 'career-bank-account',
      fieldName: 'accountNumber',
      label: 'Account Number',
      textConfig: {
        minimumInputLength: CAREER_ID_LENGTHS.ACCOUNT_MIN,
        maximumInputLength: CAREER_ID_LENGTHS.ACCOUNT_MAX,
        regex: TEXT_INPUT_ACCEPT_STRIP.DIGITS,
      },
      validators: [
        Validators.required,
        Validators.minLength(CAREER_ID_LENGTHS.ACCOUNT_MIN),
        Validators.maxLength(CAREER_ID_LENGTHS.ACCOUNT_MAX),
      ],
    },
    ifscCode: {
      fieldType: EDataType.TEXT,
      id: 'career-bank-ifsc',
      fieldName: 'ifscCode',
      label: 'IFSC Code',
      placeholder: 'SBIN0001234',
      textConfig: {
        textCase: ETextCase.UPPERCASE,
        minimumInputLength: CAREER_ID_LENGTHS.IFSC,
        maximumInputLength: CAREER_ID_LENGTHS.IFSC,
        regex: TEXT_INPUT_ACCEPT_STRIP.ALPHANUMERIC,
      },
      validators: [
        Validators.required,
        Validators.minLength(CAREER_ID_LENGTHS.IFSC),
        Validators.maxLength(CAREER_ID_LENGTHS.IFSC),
      ],
    },
    accountHolderName: {
      fieldType: EDataType.TEXT,
      id: 'career-bank-holder',
      fieldName: 'accountHolderName',
      label: 'Account Holder Name',
      textConfig: {
        textCase: ETextCase.TITLECASE,
        maximumInputLength: CAREER_PROFILE_LIMITS.TEXT_SHORT,
        regex: TEXT_INPUT_ACCEPT_STRIP.ALPHABETS_WITH_SPACES,
      },
      validators: [Validators.required],
    },
  },
});
