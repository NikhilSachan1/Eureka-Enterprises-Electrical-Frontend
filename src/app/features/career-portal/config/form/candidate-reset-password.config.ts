import { Validators } from '@angular/forms';
import { EDataType, IFormConfig, IFormInputFieldsConfig } from '@shared/types';
import { ICandidateResetPasswordFormDto } from '../../types/candidate-auth.dto';
import { CANDIDATE_PASSWORD_MIN_LENGTH } from '../../constants/career.constants';
import {
  candidatePasswordValidator,
  matchesFieldValidator,
} from '../../validators/candidate.validators';
import {
  careerLinkButton,
  careerSubmitButton,
} from './candidate-auth-buttons.config';
import { careerOtpField } from './candidate-otp-field.config';

const CANDIDATE_RESET_PASSWORD_FIELDS_CONFIG: IFormInputFieldsConfig<ICandidateResetPasswordFormDto> =
  {
    otp: careerOtpField('career-reset-otp'),
    newPassword: {
      fieldType: EDataType.PASSWORD,
      id: 'career-reset-new-password',
      fieldName: 'newPassword',
      label: 'New Password',
      hint: 'At least 8 characters, with a letter and a number.',
      validators: [
        Validators.required,
        Validators.minLength(CANDIDATE_PASSWORD_MIN_LENGTH),
        Validators.maxLength(64),
        candidatePasswordValidator,
      ],
      passwordConfig: { feedback: false, toggleMask: true },
    },
    confirmPassword: {
      fieldType: EDataType.PASSWORD,
      id: 'career-reset-confirm-password',
      fieldName: 'confirmPassword',
      label: 'Confirm Password',
      validators: [Validators.required, matchesFieldValidator('newPassword')],
      passwordConfig: { feedback: false, toggleMask: true },
    },
  };

export const CANDIDATE_RESET_PASSWORD_FORM_CONFIG: IFormConfig<ICandidateResetPasswordFormDto> =
  {
    fields: CANDIDATE_RESET_PASSWORD_FIELDS_CONFIG,
    buttons: {
      reset: careerSubmitButton('Set new password'),
      backToLogin: careerLinkButton('Back to sign in'),
    },
  };
