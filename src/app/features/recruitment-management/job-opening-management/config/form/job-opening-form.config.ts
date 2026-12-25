import {
  ADD_DEGREE_CREATE_SPEC,
  ADD_DESIGNATION_CREATE_SPEC,
} from '@shared/config/dropdown-create.config';
import { Validators } from '@angular/forms';
import { APP_CONFIG } from '@core/config';
import { COMMON_FORM_ACTIONS } from '@shared/config';
import {
  CONFIGURATION_KEYS,
  MODULE_NAMES,
  TEXT_INPUT_ACCEPT_STRIP,
  allowChars,
} from '@shared/constants';
import {
  EDataType,
  EInputNumberMode,
  ETextCase,
  IFormButtonConfig,
  IFormConfig,
  IFormInputFieldsConfig,
} from '@shared/types';
import { IJobOpeningAddFormDto } from '../../types/job-opening.dto';

const JOB_OPENING_FORM_FIELDS_CONFIG: IFormInputFieldsConfig<IJobOpeningAddFormDto> =
  {
    title: {
      fieldType: EDataType.TEXT,
      id: 'title',
      fieldName: 'title',
      label: 'Job Title',
      textConfig: { textCase: ETextCase.TITLECASE, maximumInputLength: 150 },
      validators: [Validators.required, Validators.maxLength(150)],
    },
    designation: {
      fieldType: EDataType.SELECT,
      id: 'designation',
      fieldName: 'designation',
      label: 'Hiring For (Designation)',
      allowCreate: ADD_DESIGNATION_CREATE_SPEC,
      selectConfig: {
        dynamicDropdown: {
          moduleName: MODULE_NAMES.EMPLOYEE,
          dropdownName: CONFIGURATION_KEYS.EMPLOYEE.DESIGNATIONS,
        },
        haveFilter: true,
        showClearButton: true,
      },
      validators: [Validators.required],
    },
    location: {
      fieldType: EDataType.TEXT,
      id: 'location',
      fieldName: 'location',
      label: 'Location',
      textConfig: {
        textCase: ETextCase.TITLECASE,
        maximumInputLength: 150,
        regex: allowChars(
          TEXT_INPUT_ACCEPT_STRIP.ALPHANUMERIC_WITH_SPACES,
          ',-/'
        ),
      },
      validators: [Validators.required, Validators.maxLength(150)],
    },
    employmentType: {
      fieldType: EDataType.SELECT,
      id: 'employmentType',
      fieldName: 'employmentType',
      label: 'Employment Type',
      selectConfig: {
        dynamicDropdown: {
          moduleName: MODULE_NAMES.RECRUITMENT,
          dropdownName: CONFIGURATION_KEYS.RECRUITMENT.JOB_EMPLOYMENT_TYPES,
        },
      },
      validators: [Validators.required],
    },
    openings: {
      fieldType: EDataType.NUMBER,
      id: 'openings',
      fieldName: 'openings',
      label: 'Number of Openings',
      defaultValue: 1,
      numberConfig: { minimumBoundaryValue: 1, maximumBoundaryValue: 999 },
      validators: [Validators.required, Validators.min(1)],
    },
    experienceMinYears: {
      fieldType: EDataType.NUMBER,
      id: 'experienceMinYears',
      fieldName: 'experienceMinYears',
      label: 'Minimum Experience (years)',
      defaultValue: 0,
      numberConfig: {
        minimumBoundaryValue: 0,
        maximumBoundaryValue: 60,
        maximumFractionDigits: 1,
      },
      validators: [Validators.min(0)],
    },
    experienceMaxYears: {
      fieldType: EDataType.NUMBER,
      id: 'experienceMaxYears',
      fieldName: 'experienceMaxYears',
      label: 'Maximum Experience (years)',
      numberConfig: {
        minimumBoundaryValue: 0,
        maximumBoundaryValue: 60,
        maximumFractionDigits: 1,
      },
      validators: [Validators.min(0)],
    },
    salaryMin: {
      fieldType: EDataType.NUMBER,
      id: 'salaryMin',
      fieldName: 'salaryMin',
      label: 'Salary From (monthly gross)',
      numberConfig: {
        mode: EInputNumberMode.Currency,
        currency: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
        minimumBoundaryValue: 0,
      },
    },
    salaryMax: {
      fieldType: EDataType.NUMBER,
      id: 'salaryMax',
      fieldName: 'salaryMax',
      label: 'Salary To (monthly gross)',
      numberConfig: {
        mode: EInputNumberMode.Currency,
        currency: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
        minimumBoundaryValue: 0,
      },
    },
    showSalary: {
      fieldType: EDataType.CHECKBOX,
      id: 'showSalary',
      fieldName: 'showSalary',
      defaultValue: false,
      checkboxConfig: {
        options: [
          {
            label: 'Show salary range on the careers page',
            value: 'showSalary',
          },
        ],
        binary: true,
      },
    },
    qualifications: {
      fieldType: EDataType.MULTI_SELECT,
      id: 'qualifications',
      fieldName: 'qualifications',
      label: 'Qualifications (Degrees)',
      allowCreate: ADD_DEGREE_CREATE_SPEC,
      placeholder: 'Select all degrees that can apply',
      multiSelectConfig: {
        dynamicDropdown: {
          moduleName: MODULE_NAMES.EMPLOYEE,
          dropdownName: CONFIGURATION_KEYS.EMPLOYEE.DEGREES,
        },
      },
    },
    applicationDeadline: {
      fieldType: EDataType.DATE,
      id: 'applicationDeadline',
      fieldName: 'applicationDeadline',
      label: 'Last Date to Apply',
      dateConfig: { minDate: new Date() },
    },
    skills: {
      fieldType: EDataType.AUTOCOMPLETE,
      id: 'skills',
      fieldName: 'skills',
      label: 'Skills',
      placeholder: 'Type a skill and press Tab or comma',
      autocompleteConfig: {
        multiple: true,
        addOnBlur: true,
        addOnTab: true,
        separator: ',',
        optionLabel: 'label',
        showClearButton: false,
        filterBy: 'label',
      },
    },
    description: {
      fieldType: EDataType.TEXT_AREA,
      id: 'description',
      fieldName: 'description',
      label: 'Job Description',
      placeholder:
        'About the role, shown at the top of the job page. Leave a blank line between paragraphs.',
      textAreaConfig: { rows: 6, autoResize: true },
      validators: [Validators.required],
    },
    responsibilities: {
      fieldType: EDataType.TEXT_AREA,
      id: 'responsibilities',
      fieldName: 'responsibilities',
      label: 'Responsibilities',
      placeholder: 'One point per line',
      textAreaConfig: { rows: 5, autoResize: true },
    },
    requirements: {
      fieldType: EDataType.TEXT_AREA,
      id: 'requirements',
      fieldName: 'requirements',
      label: 'Requirements',
      placeholder: 'One point per line',
      textAreaConfig: { rows: 5, autoResize: true },
    },
  };

const ADD_JOB_OPENING_FORM_BUTTONS_CONFIG: IFormButtonConfig = {
  reset: { ...COMMON_FORM_ACTIONS.RESET },
  submit: {
    ...COMMON_FORM_ACTIONS.SUBMIT,
    label: 'Save as Draft',
    tooltip: 'Save the job opening; publish it from the list when ready',
  },
};

const EDIT_JOB_OPENING_FORM_BUTTONS_CONFIG: IFormButtonConfig = {
  reset: { ...COMMON_FORM_ACTIONS.RESET },
  submit: {
    ...COMMON_FORM_ACTIONS.SUBMIT,
    label: 'Update Job Opening',
    tooltip: 'Save the changes to this job opening',
  },
};

export const ADD_JOB_OPENING_FORM_CONFIG: IFormConfig<IJobOpeningAddFormDto> = {
  fields: JOB_OPENING_FORM_FIELDS_CONFIG,
  buttons: ADD_JOB_OPENING_FORM_BUTTONS_CONFIG,
};

export const EDIT_JOB_OPENING_FORM_CONFIG: IFormConfig<IJobOpeningAddFormDto> =
  {
    fields: JOB_OPENING_FORM_FIELDS_CONFIG,
    buttons: EDIT_JOB_OPENING_FORM_BUTTONS_CONFIG,
  };
