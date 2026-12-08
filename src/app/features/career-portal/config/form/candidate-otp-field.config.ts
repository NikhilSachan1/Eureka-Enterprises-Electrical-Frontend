import { Validators } from '@angular/forms';
import { EDataType, IInputFieldsConfig } from '@shared/types';
import { CAREER_OTP_LENGTH } from '../../constants/career.constants';

/** The 6-box code input used on the verify and reset pages. */
export const careerOtpField = (id: string): Partial<IInputFieldsConfig> => ({
  fieldType: EDataType.INDIVIDUAL_NUMBER,
  id,
  fieldName: 'otp',
  label: 'Verification Code',
  individualNumberConfig: {
    length: CAREER_OTP_LENGTH,
    integerOnly: true,
    separators: [],
  },
  validators: [
    Validators.required,
    Validators.minLength(CAREER_OTP_LENGTH),
    Validators.maxLength(CAREER_OTP_LENGTH),
  ],
});
