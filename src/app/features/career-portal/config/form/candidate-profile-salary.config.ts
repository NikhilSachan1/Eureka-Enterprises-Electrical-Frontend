import { Validators } from '@angular/forms';
import { APP_CONFIG } from '@core/config';
import {
  IInputFieldsConfig,
  EDataType,
  EInputNumberMode,
  IFormConfig,
  IOptionDropdown,
} from '@shared/types';
import {
  CAREER_CTC_PERIOD_OPTIONS,
  CAREER_PROFILE_LIMITS,
} from '../../constants/career-profile.constants';
import { ICandidateSalaryNoticeFormDto } from '../../types/candidate-profile.dto';

const ctcField = (
  id: string,
  fieldName: string,
  label: string,
  hint: string
): Partial<IInputFieldsConfig> => ({
  fieldType: EDataType.NUMBER,
  id,
  fieldName,
  label,
  hint,
  numberConfig: {
    mode: EInputNumberMode.Currency,
    currency: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
    minimumBoundaryValue: 0,
    maximumBoundaryValue: CAREER_PROFILE_LIMITS.MAX_CTC,
    maximumFractionDigits: 0,
  },
});

/** A fresher is not asked for a current salary or notice. */
export const buildCandidateSalaryFormConfig = (
  isFresher: boolean,
  noticeOptions: IOptionDropdown[]
): IFormConfig<ICandidateSalaryNoticeFormDto> => ({
  fields: {
    ctcPeriod: {
      fieldType: EDataType.SELECT,
      id: 'career-salary-period',
      fieldName: 'ctcPeriod',
      label: 'Salary amounts are',
      hint: 'Pick per month if you are typing your monthly salary.',
      selectConfig: { optionsDropdown: CAREER_CTC_PERIOD_OPTIONS },
      validators: [Validators.required],
    },
    currentCtc: {
      ...ctcField(
        'career-salary-current',
        'currentCtc',
        'Current CTC',
        'Fixed pay plus any variable, before tax.'
      ),
      validators: isFresher ? [] : [Validators.required, Validators.min(0)],
    },
    expectedCtc: {
      ...ctcField(
        'career-salary-expected',
        'expectedCtc',
        'Expected CTC',
        isFresher
          ? 'What you hope to earn in your first job.'
          : 'What you would like in your next job.'
      ),
      validators: [Validators.required, Validators.min(0)],
    },
    noticePeriodDays: {
      fieldType: EDataType.SELECT,
      id: 'career-salary-notice',
      fieldName: 'noticePeriodDays',
      label: isFresher ? 'When can you join?' : 'Notice Period',
      selectConfig: { optionsDropdown: noticeOptions },
      validators: [Validators.required],
    },
    isServingNotice: {
      fieldType: EDataType.CHECKBOX,
      id: 'career-salary-serving',
      fieldName: 'isServingNotice',
      defaultValue: false,
      checkboxConfig: {
        options: [
          {
            label: 'I have resigned and am serving my notice',
            value: 'isServingNotice',
          },
        ],
        binary: true,
      },
    },
    lastWorkingDay: {
      fieldType: EDataType.DATE,
      id: 'career-salary-last-day',
      fieldName: 'lastWorkingDay',
      label: 'Last Working Day',
      dateConfig: { minDate: new Date() },
    },
  },
});
