import { Validators } from '@angular/forms';
import { TEXT_INPUT_ACCEPT_STRIP } from '@shared/constants';
import { EDataType, ETextCase, IFormConfig } from '@shared/types';
import { CAREER_ID_LENGTHS } from '../../constants/career-profile.constants';
import { ICandidateIdentityFormDto } from '../../types/candidate-profile.dto';

/**
 * ID numbers, field for field like add-employee. Aadhaar and PAN are required; the rest
 * are asked only if the candidate has them.
 */
export const CANDIDATE_IDENTITY_FORM_FIELDS: IFormConfig<ICandidateIdentityFormDto>['fields'] =
  {
    aadharNumber: {
      fieldType: EDataType.TEXT,
      id: 'career-identity-aadhar',
      fieldName: 'aadharNumber',
      label: 'Aadhaar Number',
      textConfig: {
        minimumInputLength: CAREER_ID_LENGTHS.AADHAR,
        maximumInputLength: CAREER_ID_LENGTHS.AADHAR,
        regex: TEXT_INPUT_ACCEPT_STRIP.DIGITS,
      },
      validators: [
        Validators.required,
        Validators.minLength(CAREER_ID_LENGTHS.AADHAR),
        Validators.maxLength(CAREER_ID_LENGTHS.AADHAR),
      ],
    },
    panNumber: {
      fieldType: EDataType.TEXT,
      id: 'career-identity-pan',
      fieldName: 'panNumber',
      label: 'PAN Number',
      placeholder: 'ABCDE1234F',
      textConfig: {
        textCase: ETextCase.UPPERCASE,
        minimumInputLength: CAREER_ID_LENGTHS.PAN,
        maximumInputLength: CAREER_ID_LENGTHS.PAN,
        regex: TEXT_INPUT_ACCEPT_STRIP.ALPHANUMERIC,
      },
      validators: [
        Validators.required,
        Validators.minLength(CAREER_ID_LENGTHS.PAN),
        Validators.maxLength(CAREER_ID_LENGTHS.PAN),
      ],
    },
    passportNumber: {
      fieldType: EDataType.TEXT,
      id: 'career-identity-passport',
      fieldName: 'passportNumber',
      label: 'Passport Number (optional)',
      textConfig: {
        textCase: ETextCase.UPPERCASE,
        minimumInputLength: CAREER_ID_LENGTHS.PASSPORT,
        maximumInputLength: CAREER_ID_LENGTHS.PASSPORT,
        regex: TEXT_INPUT_ACCEPT_STRIP.ALPHANUMERIC,
      },
      validators: [
        Validators.minLength(CAREER_ID_LENGTHS.PASSPORT),
        Validators.maxLength(CAREER_ID_LENGTHS.PASSPORT),
      ],
    },
    drivingLicenseNumber: {
      fieldType: EDataType.TEXT,
      id: 'career-identity-licence',
      fieldName: 'drivingLicenseNumber',
      label: 'Driving Licence Number (optional)',
      textConfig: {
        textCase: ETextCase.UPPERCASE,
        minimumInputLength: CAREER_ID_LENGTHS.DRIVING_LICENSE_MIN,
        maximumInputLength: CAREER_ID_LENGTHS.DRIVING_LICENSE_MAX,
        regex: TEXT_INPUT_ACCEPT_STRIP.ALPHANUMERIC,
      },
      validators: [
        Validators.minLength(CAREER_ID_LENGTHS.DRIVING_LICENSE_MIN),
        Validators.maxLength(CAREER_ID_LENGTHS.DRIVING_LICENSE_MAX),
      ],
    },
    esicNumber: {
      fieldType: EDataType.TEXT,
      id: 'career-identity-esic',
      fieldName: 'esicNumber',
      label: 'ESIC Number (optional)',
      textConfig: {
        minimumInputLength: CAREER_ID_LENGTHS.ESIC,
        maximumInputLength: CAREER_ID_LENGTHS.ESIC,
        regex: TEXT_INPUT_ACCEPT_STRIP.DIGITS,
      },
      validators: [
        Validators.minLength(CAREER_ID_LENGTHS.ESIC),
        Validators.maxLength(CAREER_ID_LENGTHS.ESIC),
      ],
    },
    uanNumber: {
      fieldType: EDataType.TEXT,
      id: 'career-identity-uan',
      fieldName: 'uanNumber',
      label: 'UAN Number (optional)',
      textConfig: {
        minimumInputLength: CAREER_ID_LENGTHS.UAN,
        maximumInputLength: CAREER_ID_LENGTHS.UAN,
        regex: TEXT_INPUT_ACCEPT_STRIP.DIGITS,
      },
      validators: [
        Validators.minLength(CAREER_ID_LENGTHS.UAN),
        Validators.maxLength(CAREER_ID_LENGTHS.UAN),
      ],
    },
  };
