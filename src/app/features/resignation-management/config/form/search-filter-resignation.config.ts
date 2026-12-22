import { COMMON_FORM_ACTIONS } from '@shared/config';
import { COMMON_SEARCH_FILTER_FIELDS_CONFIG } from '@shared/config/common-search-filter.config';
import {
  EDataType,
  ETableFilterMatchMode,
  ITableSearchFilterFormConfig,
  ITableSearchFilterInputFieldsConfig,
} from '@shared/types';
import {
  EXIT_TYPE_OPTIONS,
  RESIGNATION_STATUS_OPTIONS,
} from '../../constants/resignation.constants';
import { IResignationGetFormDto } from '../../types/resignation.dto';

const FIELDS: ITableSearchFilterInputFieldsConfig<
  IResignationGetFormDto & { globalSearch?: string }
> = {
  type: {
    fieldType: EDataType.SELECT,
    id: 'type',
    fieldName: 'type',
    label: 'Type',
    selectConfig: {
      optionsDropdown: EXIT_TYPE_OPTIONS,
      showClearButton: true,
    },
    matchmode: ETableFilterMatchMode.EQUALS,
  },
  status: {
    fieldType: EDataType.SELECT,
    id: 'status',
    fieldName: 'status',
    label: 'Status',
    selectConfig: {
      optionsDropdown: RESIGNATION_STATUS_OPTIONS,
      showClearButton: true,
    },
    matchmode: ETableFilterMatchMode.EQUALS,
  },
  globalSearch: {
    ...COMMON_SEARCH_FILTER_FIELDS_CONFIG.globalSearch,
    hint: 'Search by employee name or code',
  },
};

export const SEARCH_FILTER_RESIGNATION_FORM_CONFIG: ITableSearchFilterFormConfig<IResignationGetFormDto> =
  {
    fields: FIELDS,
    buttons: {
      reset: { ...COMMON_FORM_ACTIONS.RESET },
      submit: { ...COMMON_FORM_ACTIONS.FILTER },
    },
  };
