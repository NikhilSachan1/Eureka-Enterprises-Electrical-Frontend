import { IFormConfig, IFormInputFieldsConfig } from '@shared/types';
import { ICandidateVerifyEmailFormDto } from '../../types/candidate-auth.dto';
import {
  careerLinkButton,
  careerSubmitButton,
} from './candidate-auth-buttons.config';
import { careerOtpField } from './candidate-otp-field.config';

const CANDIDATE_VERIFY_EMAIL_FIELDS_CONFIG: IFormInputFieldsConfig<ICandidateVerifyEmailFormDto> =
  {
    otp: careerOtpField('career-verify-otp'),
  };

export const CANDIDATE_VERIFY_EMAIL_FORM_CONFIG: IFormConfig<ICandidateVerifyEmailFormDto> =
  {
    fields: CANDIDATE_VERIFY_EMAIL_FIELDS_CONFIG,
    buttons: {
      verify: careerSubmitButton('Verify email'),
      backToLogin: careerLinkButton('Back to sign in'),
    },
  };
