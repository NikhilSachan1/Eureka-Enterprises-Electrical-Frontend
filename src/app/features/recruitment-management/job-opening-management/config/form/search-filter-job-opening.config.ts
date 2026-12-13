import { COMMON_FORM_ACTIONS, JOB_OPENING_STATUS_DATA } from '@shared/config';
import { CONFIGURATION_KEYS, MODULE_NAMES } from '@shared/constants';
import { COMMON_SEARCH_FILTER_FIELDS_CONFIG } from '@shared/config/common-search-filter.config';
import {
  EDataType,
  ETableFilterMatchMode,
  IFormButtonConfig,
  ITableSearchFilterFormConfig,
  ITableSearchFilterInputFieldsConfig,
} from '@shared/types';
import { IJobOpeningGetFormDto } from '../../types/job-opening.dto';

const SEARCH_FILTER_JOB_OPENING_FORM_FIELDS_CONFIG: ITableSearchFilterInputFieldsConfig<
  IJobOpeningGetFormDto & { globalSearch?: string }
> = {
  status: {
    fieldType: EDataType.SELECT,
    id: 'status',
    fieldName: 'status',
    label: 'Status',
    selectConfig: {
      optionsDropdown: JOB_OPENING_STATUS_DATA,
      showClearButton: true,
    },
    matchmode: ETableFilterMatchMode.EQUALS,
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
      showClearButton: true,
    },
    matchmode: ETableFilterMatchMode.EQUALS,
  },
  globalSearch: {
    ...COMMON_SEARCH_FILTER_FIELDS_CONFIG.globalSearch,
    hint: 'Search by title, designation or location',
  },
};

const SEARCH_FILTER_JOB_OPENING_FORM_BUTTONS_CONFIG: IFormButtonConfig = {
  reset: { ...COMMON_FORM_ACTIONS.RESET },
  submit: { ...COMMON_FORM_ACTIONS.FILTER },
};

export const SEARCH_FILTER_JOB_OPENING_FORM_CONFIG: ITableSearchFilterFormConfig<IJobOpeningGetFormDto> =
  {
    fields: SEARCH_FILTER_JOB_OPENING_FORM_FIELDS_CONFIG,
    buttons: SEARCH_FILTER_JOB_OPENING_FORM_BUTTONS_CONFIG,
  };
