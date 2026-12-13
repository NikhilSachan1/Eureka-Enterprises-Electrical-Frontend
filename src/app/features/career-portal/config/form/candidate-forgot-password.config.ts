import { Validators } from '@angular/forms';
import { EDataType, IFormConfig, IFormInputFieldsConfig } from '@shared/types';
import { ICandidateForgotPasswordFormDto } from '../../types/candidate-auth.dto';
import {
  careerLinkButton,
  careerSubmitButton,
} from './candidate-auth-buttons.config';

const CANDIDATE_FORGOT_PASSWORD_FIELDS_CONFIG: IFormInputFieldsConfig<ICandidateForgotPasswordFormDto> =
  {
    email: {
      fieldType: EDataType.TEXT,
      id: 'career-forgot-email',
      fieldName: 'email',
      label: 'Email',
      validators: [Validators.required, Validators.email],
    },
  };

export const CANDIDATE_FORGOT_PASSWORD_FORM_CONFIG: IFormConfig<ICandidateForgotPasswordFormDto> =
  {
    fields: CANDIDATE_FORGOT_PASSWORD_FIELDS_CONFIG,
    buttons: {
      sendCode: careerSubmitButton('Send reset code'),
      backToLogin: careerLinkButton('Back to sign in'),
    },
  };
