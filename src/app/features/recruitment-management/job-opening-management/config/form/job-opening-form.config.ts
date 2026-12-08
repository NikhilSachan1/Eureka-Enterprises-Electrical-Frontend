import { Validators } from '@angular/forms';
import { APP_CONFIG } from '@core/config';
import { COMMON_FORM_ACTIONS } from '@shared/config';
import { TEXT_INPUT_ACCEPT_STRIP, allowChars } from '@shared/constants';
import {
  EDataType,
  EEditorToolbarOption,
  EInputNumberMode,
  ETextCase,
  IFormButtonConfig,
  IFormConfig,
  IFormInputFieldsConfig,
} from '@shared/types';
import { editorRequiredValidator } from '@shared/utility/validators.util';
import { IJobOpeningAddFormDto } from '../../types/job-opening.dto';
import { JOB_EMPLOYMENT_TYPE_OPTIONS } from '../../constants';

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
    department: {
      fieldType: EDataType.TEXT,
      id: 'department',
      fieldName: 'department',
      label: 'Department',
      textConfig: { textCase: ETextCase.TITLECASE, maximumInputLength: 100 },
      validators: [Validators.maxLength(100)],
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
      selectConfig: { optionsDropdown: JOB_EMPLOYMENT_TYPE_OPTIONS },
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
    qualification: {
      fieldType: EDataType.TEXT,
      id: 'qualification',
      fieldName: 'qualification',
      label: 'Qualification',
      placeholder: 'e.g. B.Tech / Diploma in Electrical',
      textConfig: { maximumInputLength: 255 },
      validators: [Validators.maxLength(255)],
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
      fieldType: EDataType.EDITOR,
      id: 'description',
      fieldName: 'description',
      label: 'Job Description',
      placeholder: 'About the role, shown at the top of the job page',
      editorConfig: {
        height: '240px',
        toolbarFilter: {
          include: [
            EEditorToolbarOption.HEADER,
            EEditorToolbarOption.LIST,
            EEditorToolbarOption.BOLD,
            EEditorToolbarOption.ITALIC,
            EEditorToolbarOption.LINK,
          ],
        },
      },
      validators: [editorRequiredValidator()],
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
