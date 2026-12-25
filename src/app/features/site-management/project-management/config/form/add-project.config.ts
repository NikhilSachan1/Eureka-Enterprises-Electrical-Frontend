import { COMMON_FORM_ACTIONS } from '@shared/config';
import {
  ADD_CITY_CREATE_SPEC,
  ADD_PROJECT_TYPE_CREATE_SPEC,
  ADD_PROJECT_WORK_TYPE_CREATE_SPEC,
  CITY_BY_STATE_SELECT_CONFIG,
} from '@shared/config/dropdown-create.config';
import {
  EDataType,
  EDateSelectionMode,
  ETextCase,
  IFormButtonConfig,
  IFormConfig,
  IFormInputFieldsConfig,
} from '@shared/types';
import { Validators } from '@angular/forms';
import {
  CONFIGURATION_KEYS,
  MODULE_NAMES,
  TEXT_INPUT_ACCEPT_STRIP,
} from '@shared/constants';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { IProjectAddFormDto } from '../../types/project.dto';
import { AddContractorComponent } from '@features/site-management/contractor-management/components/add-contractor/add-contractor.component';
import { AddCompanyComponent } from '@features/site-management/company-management/components/add-company/add-company.component';

const ADD_PROJECT_FORM_FIELDS_CONFIG: IFormInputFieldsConfig<IProjectAddFormDto> =
  {
    projectName: {
      id: 'projectName',
      fieldName: 'projectName',
      label: 'Project Name',
      fieldType: EDataType.TEXT,
      textConfig: {
        textCase: ETextCase.TITLECASE,
      },
      validators: [Validators.required],
    },
    projectType: {
      id: 'projectType',
      fieldName: 'projectType',
      label: 'Project Type',
      fieldType: EDataType.MULTI_SELECT,
      allowCreate: ADD_PROJECT_TYPE_CREATE_SPEC,
      multiSelectConfig: {
        dynamicDropdown: {
          moduleName: MODULE_NAMES.PROJECT,
          dropdownName: CONFIGURATION_KEYS.PROJECT.PROJECT_TYPES,
        },
      },
      validators: [Validators.required],
    },
    companyName: {
      id: 'companyName',
      fieldName: 'companyName',
      label: 'Company Name',
      fieldType: EDataType.SELECT,
      allowCreate: {
        component: AddCompanyComponent,
        actionLabel: 'Add company',
        header: 'Add Company',
        subtitle: 'Add a new company',
        permission: APP_PERMISSION.COMPANY.ADD,
      },
      selectConfig: {
        dynamicDropdown: {
          moduleName: MODULE_NAMES.COMPANY,
          dropdownName: CONFIGURATION_KEYS.COMPANY.COMPANY_LIST,
        },
      },
      validators: [Validators.required],
    },
    contractorNames: {
      id: 'contractorNames',
      fieldName: 'contractorNames',
      label: 'Contractor Names',
      fieldType: EDataType.MULTI_SELECT,
      allowCreate: {
        component: AddContractorComponent,
        actionLabel: 'Add contractor',
        header: 'Add Contractor',
        subtitle: 'Add a new contractor',
        permission: APP_PERMISSION.CONTRACTOR.ADD,
      },
      multiSelectConfig: {
        dynamicDropdown: {
          moduleName: MODULE_NAMES.CONTRACTOR,
          dropdownName: CONFIGURATION_KEYS.CONTRACTOR.CONTRACTOR_LIST,
        },
      },
      validators: [Validators.required],
    },
    siteManagerName: {
      id: 'siteManagerName',
      fieldName: 'siteManagerName',
      label: 'Site Manager Name',
      fieldType: EDataType.AUTOCOMPLETE,
      autocompleteConfig: {
        dynamicDropdown: {
          moduleName: MODULE_NAMES.EMPLOYEE,
          dropdownName: CONFIGURATION_KEYS.EMPLOYEE.EMPLOYEE_LIST,
          employeeStatusFilter: ['ACTIVE'],
        },
        optionValue: 'label',
      },
      validators: [Validators.required],
    },
    siteManagerContact: {
      id: 'managerContact',
      fieldName: 'siteManagerContact',
      label: 'Site Manager Contact',
      fieldType: EDataType.TEXT,
      textConfig: {
        minimumInputLength: 10,
        maximumInputLength: 10,
        regex: TEXT_INPUT_ACCEPT_STRIP.DIGITS,
      },
      numberConfig: {
        allowNumberFormatting: false,
      },
      validators: [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(10),
      ],
    },
    timeline: {
      id: 'timeline',
      fieldName: 'timeline',
      label: 'Project timeline start date – end date',
      fieldType: EDataType.DATE,
      dateConfig: {
        selectionMode: EDateSelectionMode.Range,
      },
      validators: [Validators.required],
    },
    state: {
      id: 'state',
      fieldName: 'state',
      label: 'State',
      fieldType: EDataType.SELECT,
      selectConfig: {
        dynamicDropdown: {
          moduleName: MODULE_NAMES.COMMON,
          dropdownName: CONFIGURATION_KEYS.COMMON.STATES,
        },
      },
      validators: [Validators.required],
    },
    city: {
      id: 'city',
      fieldName: 'city',
      label: 'City',
      fieldType: EDataType.SELECT,
      allowCreate: ADD_CITY_CREATE_SPEC,
      selectConfig: CITY_BY_STATE_SELECT_CONFIG,
      validators: [Validators.required],
    },
    pincode: {
      id: 'pincode',
      fieldName: 'pincode',
      label: 'Pin Code',
      fieldType: EDataType.TEXT,
      textConfig: {
        minimumInputLength: 6,
        maximumInputLength: 6,
        regex: TEXT_INPUT_ACCEPT_STRIP.DIGITS,
      },
      validators: [Validators.minLength(6), Validators.maxLength(6)],
    },
    baseDistanceKm: {
      id: 'baseDistanceKm',
      fieldName: 'baseDistanceKm',
      label: 'Base Distance (Km)',
      hint: 'One-way distance in km from the project site to home or office (not round trip).',
      fieldType: EDataType.NUMBER,
      validators: [Validators.required],
    },
    workTypes: {
      id: 'workTypes',
      fieldName: 'workTypes',
      label: 'Work Types',
      fieldType: EDataType.MULTI_SELECT,
      allowCreate: ADD_PROJECT_WORK_TYPE_CREATE_SPEC,
      multiSelectConfig: {
        dynamicDropdown: {
          moduleName: MODULE_NAMES.PROJECT,
          dropdownName: CONFIGURATION_KEYS.PROJECT.PROJECT_WORK_TYPES,
        },
      },
      validators: [Validators.required],
    },
    remarks: {
      id: 'remarks',
      fieldName: 'remarks',
      label: 'Remarks',
      fieldType: EDataType.TEXT_AREA,
    },
  };

const ADD_PROJECT_FORM_BUTTONS_CONFIG: IFormButtonConfig = {
  reset: {
    ...COMMON_FORM_ACTIONS.RESET,
  },
  submit: {
    ...COMMON_FORM_ACTIONS.SUBMIT,
    label: 'Add Project',
    tooltip: 'Add a new project',
  },
};

export const ADD_PROJECT_FORM_CONFIG: IFormConfig<IProjectAddFormDto> = {
  fields: ADD_PROJECT_FORM_FIELDS_CONFIG,
  buttons: ADD_PROJECT_FORM_BUTTONS_CONFIG,
};
