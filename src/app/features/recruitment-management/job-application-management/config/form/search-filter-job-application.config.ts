import { COMMON_FORM_ACTIONS } from '@shared/config';
import { COMMON_SEARCH_FILTER_FIELDS_CONFIG } from '@shared/config/common-search-filter.config';
import {
  EDataType,
  ETableFilterMatchMode,
  IFormButtonConfig,
  IOptionDropdown,
  ITableSearchFilterFormConfig,
  ITableSearchFilterInputFieldsConfig,
} from '@shared/types';
import { JOB_APPLICATION_STATUS_OPTIONS } from '../../constants';
import { IJobApplicationGetFormDto } from '../../types/job-application.dto';

const buildFields = (
  jobOptions: IOptionDropdown[]
): ITableSearchFilterInputFieldsConfig<
  IJobApplicationGetFormDto & { globalSearch?: string }
> => ({
  jobOpeningId: {
    fieldType: EDataType.SELECT,
    id: 'jobOpeningId',
    fieldName: 'jobOpeningId',
    label: 'Job',
    selectConfig: {
      optionsDropdown: jobOptions,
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
      optionsDropdown: JOB_APPLICATION_STATUS_OPTIONS,
      showClearButton: true,
    },
    matchmode: ETableFilterMatchMode.EQUALS,
  },
  globalSearch: {
    ...COMMON_SEARCH_FILTER_FIELDS_CONFIG.globalSearch,
    hint: 'Search by candidate name, email or mobile',
  },
});

const BUTTONS: IFormButtonConfig = {
  reset: { ...COMMON_FORM_ACTIONS.RESET },
  submit: { ...COMMON_FORM_ACTIONS.FILTER },
};

/** The job filter lists only jobs that have applications, loaded by the route. */
export const buildSearchFilterJobApplicationFormConfig = (
  jobOptions: IOptionDropdown[]
): ITableSearchFilterFormConfig<IJobApplicationGetFormDto> => ({
  fields: buildFields(jobOptions),
  buttons: BUTTONS,
});
