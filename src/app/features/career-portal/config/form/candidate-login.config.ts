import { Validators } from '@angular/forms';
import { EDataType, IFormConfig, IFormInputFieldsConfig } from '@shared/types';
import { ICandidateLoginFormDto } from '../../types/candidate-auth.dto';
import {
  careerLinkButton,
  careerSubmitButton,
} from './candidate-auth-buttons.config';

const CANDIDATE_LOGIN_FIELDS_CONFIG: IFormInputFieldsConfig<ICandidateLoginFormDto> =
  {
    email: {
      fieldType: EDataType.TEXT,
      id: 'career-login-email',
      fieldName: 'email',
      label: 'Email',
      validators: [Validators.required, Validators.email],
    },
    password: {
      fieldType: EDataType.PASSWORD,
      id: 'career-login-password',
      fieldName: 'password',
      label: 'Password',
      validators: [Validators.required],
      passwordConfig: { feedback: false, toggleMask: true },
    },
  };

export const CANDIDATE_LOGIN_FORM_CONFIG: IFormConfig<ICandidateLoginFormDto> =
  {
    fields: CANDIDATE_LOGIN_FIELDS_CONFIG,
    buttons: {
      signIn: careerSubmitButton('Sign in'),
      forgotPassword: careerLinkButton('Forgot password?'),
      signUp: careerLinkButton('Create an account'),
    },
  };
