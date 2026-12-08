import { Validators } from '@angular/forms';
import { TEXT_INPUT_ACCEPT_STRIP } from '@shared/constants';
import { EDataType, IFormConfig, IFormInputFieldsConfig } from '@shared/types';
import { ICandidateSignupFormDto } from '../../types/candidate-auth.dto';
import { CANDIDATE_PASSWORD_MIN_LENGTH } from '../../constants/career.constants';
import {
  candidatePasswordValidator,
  candidatePhoneValidator,
  matchesFieldValidator,
} from '../../validators/candidate.validators';
import {
  careerLinkButton,
  careerSubmitButton,
} from './candidate-auth-buttons.config';

const CANDIDATE_SIGNUP_FIELDS_CONFIG: IFormInputFieldsConfig<ICandidateSignupFormDto> =
  {
    firstName: {
      fieldType: EDataType.TEXT,
      id: 'career-signup-first-name',
      fieldName: 'firstName',
      label: 'First Name',
      textConfig: { regex: TEXT_INPUT_ACCEPT_STRIP.ALPHABETS_WITH_SPACES },
      validators: [Validators.required, Validators.maxLength(100)],
    },
    lastName: {
      fieldType: EDataType.TEXT,
      id: 'career-signup-last-name',
      fieldName: 'lastName',
      label: 'Last Name',
      textConfig: { regex: TEXT_INPUT_ACCEPT_STRIP.ALPHABETS_WITH_SPACES },
      validators: [Validators.required, Validators.maxLength(100)],
    },
    email: {
      fieldType: EDataType.TEXT,
      id: 'career-signup-email',
      fieldName: 'email',
      label: 'Email',
      hint: 'We will send a code to verify it.',
      validators: [
        Validators.required,
        Validators.email,
        Validators.maxLength(150),
      ],
    },
    phone: {
      fieldType: EDataType.TEXT,
      id: 'career-signup-phone',
      fieldName: 'phone',
      label: 'Mobile Number',
      textConfig: {
        minimumInputLength: 10,
        maximumInputLength: 10,
        regex: TEXT_INPUT_ACCEPT_STRIP.DIGITS,
      },
      validators: [Validators.required, candidatePhoneValidator],
    },
    password: {
      fieldType: EDataType.PASSWORD,
      id: 'career-signup-password',
      fieldName: 'password',
      label: 'Password',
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
      id: 'career-signup-confirm-password',
      fieldName: 'confirmPassword',
      label: 'Confirm Password',
      validators: [Validators.required, matchesFieldValidator('password')],
      passwordConfig: { feedback: false, toggleMask: true },
    },
  };

export const CANDIDATE_SIGNUP_FORM_CONFIG: IFormConfig<ICandidateSignupFormDto> =
  {
    fields: CANDIDATE_SIGNUP_FIELDS_CONFIG,
    buttons: {
      signUp: careerSubmitButton('Create account'),
      signIn: careerLinkButton('Sign in'),
    },
  };
