import { Validators } from '@angular/forms';
import { TEXT_INPUT_ACCEPT_STRIP, allowChars } from '@shared/constants';
import {
  EDataType,
  ETextCase,
  IFormConfig,
  IOptionDropdown,
} from '@shared/types';
import {
  CAREER_PHONE_LENGTH,
  CAREER_PINCODE_LENGTH,
  CAREER_PROFILE_LIMITS,
} from '../../constants/career-profile.constants';
import { ICandidatePersonalFormDto } from '../../types/candidate-profile.dto';

const today = new Date();
/** Same characters the employee address fields allow. */
const ADDRESS_CHARS = allowChars(
  TEXT_INPUT_ACCEPT_STRIP.ALPHANUMERIC_WITH_SPACES,
  `,./#()&'-`
);
const yearsAgo = (years: number): Date =>
  new Date(today.getFullYear() - years, today.getMonth(), today.getDate());

/**
 * Personal details, field for field like the employee form. Gender, blood group and
 * state come from the ERP lists (passed in); city options follow the chosen state.
 */
export const buildCandidatePersonalFormConfig = (
  genders: IOptionDropdown[],
  bloodGroups: IOptionDropdown[],
  states: IOptionDropdown[]
): IFormConfig<ICandidatePersonalFormDto> => ({
  fields: {
    fatherName: {
      fieldType: EDataType.TEXT,
      id: 'career-profile-father',
      fieldName: 'fatherName',
      label: 'Father Name',
      textConfig: {
        textCase: ETextCase.TITLECASE,
        maximumInputLength: CAREER_PROFILE_LIMITS.TEXT_SHORT,
        regex: TEXT_INPUT_ACCEPT_STRIP.ALPHABETS_WITH_SPACES,
      },
      validators: [Validators.required],
    },
    dateOfBirth: {
      fieldType: EDataType.DATE,
      id: 'career-profile-dob',
      fieldName: 'dateOfBirth',
      label: 'Date of Birth',
      dateConfig: {
        maxDate: yearsAgo(CAREER_PROFILE_LIMITS.MIN_AGE_YEARS),
        minDate: yearsAgo(CAREER_PROFILE_LIMITS.MAX_AGE_YEARS),
      },
      validators: [Validators.required],
    },
    gender: {
      fieldType: EDataType.SELECT,
      id: 'career-profile-gender',
      fieldName: 'gender',
      label: 'Gender',
      selectConfig: { optionsDropdown: genders },
      validators: [Validators.required],
    },
    bloodGroup: {
      fieldType: EDataType.SELECT,
      id: 'career-profile-blood-group',
      fieldName: 'bloodGroup',
      label: 'Blood Group',
      selectConfig: { optionsDropdown: bloodGroups, haveFilter: false },
      validators: [Validators.required],
    },
    emergencyContactNumber: {
      fieldType: EDataType.TEXT,
      id: 'career-profile-emergency',
      fieldName: 'emergencyContactNumber',
      label: 'Emergency Contact Number',
      hint: 'A family member or friend we can call in an emergency.',
      textConfig: {
        minimumInputLength: 10,
        maximumInputLength: 10,
        regex: TEXT_INPUT_ACCEPT_STRIP.DIGITS,
      },
      validators: [
        Validators.required,
        Validators.minLength(CAREER_PHONE_LENGTH),
        Validators.maxLength(CAREER_PHONE_LENGTH),
      ],
    },
    houseNumber: {
      fieldType: EDataType.TEXT,
      id: 'career-profile-house',
      fieldName: 'houseNumber',
      label: 'House Number',
      textConfig: {
        textCase: ETextCase.UPPERCASE,
        maximumInputLength: CAREER_PROFILE_LIMITS.TEXT_SHORT,
        regex: ADDRESS_CHARS,
      },
      validators: [Validators.required],
    },
    streetName: {
      fieldType: EDataType.TEXT,
      id: 'career-profile-street',
      fieldName: 'streetName',
      label: 'Street Name',
      textConfig: {
        textCase: ETextCase.TITLECASE,
        maximumInputLength: CAREER_PROFILE_LIMITS.TEXT_MEDIUM,
        regex: ADDRESS_CHARS,
      },
      validators: [Validators.required],
    },
    landmark: {
      fieldType: EDataType.TEXT,
      id: 'career-profile-landmark',
      fieldName: 'landmark',
      label: 'Landmark (optional)',
      textConfig: {
        textCase: ETextCase.TITLECASE,
        maximumInputLength: CAREER_PROFILE_LIMITS.TEXT_MEDIUM,
        regex: ADDRESS_CHARS,
      },
    },
    state: {
      fieldType: EDataType.SELECT,
      id: 'career-profile-state',
      fieldName: 'state',
      label: 'State',
      selectConfig: { optionsDropdown: states, haveFilter: true },
      validators: [Validators.required],
    },
    city: {
      fieldType: EDataType.AUTOCOMPLETE,
      id: 'career-profile-city',
      fieldName: 'city',
      label: 'City',
      placeholder: 'Pick a state first, then type your city',
      autocompleteConfig: {
        optionsDropdown: [],
        optionLabel: 'label',
        optionValue: 'label',
        filterBy: 'label',
        showClearButton: true,
      },
      validators: [Validators.required],
    },
    pincode: {
      fieldType: EDataType.TEXT,
      id: 'career-profile-pincode',
      fieldName: 'pincode',
      label: 'Pin Code',
      textConfig: {
        minimumInputLength: 6,
        maximumInputLength: 6,
        regex: TEXT_INPUT_ACCEPT_STRIP.DIGITS,
      },
      validators: [
        Validators.required,
        Validators.minLength(CAREER_PINCODE_LENGTH),
        Validators.maxLength(CAREER_PINCODE_LENGTH),
      ],
    },
  },
});
