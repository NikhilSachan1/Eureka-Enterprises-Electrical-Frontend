import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import {
  CANDIDATE_PASSWORD_PATTERN,
  CANDIDATE_PHONE_PATTERN,
} from '../constants/career.constants';

/** The input field shows `customMessage` as the error text. */
const fail = (customMessage: string): ValidationErrors => ({ customMessage });

export const candidatePasswordValidator: ValidatorFn = (
  control: AbstractControl
) =>
  !control.value || CANDIDATE_PASSWORD_PATTERN.test(String(control.value))
    ? null
    : fail('Use at least one letter and one number');

export const candidatePhoneValidator: ValidatorFn = (
  control: AbstractControl
) =>
  !control.value || CANDIDATE_PHONE_PATTERN.test(String(control.value))
    ? null
    : fail('Enter a valid 10-digit mobile number');

/** For a "confirm password" field: must equal the sibling `passwordField`. */
export const matchesFieldValidator =
  (passwordField: string): ValidatorFn =>
  (control: AbstractControl) => {
    const password = control.parent?.get(passwordField)?.value;
    if (!control.value || !password) {
      return null;
    }
    return control.value === password ? null : { mismatch: true };
  };
