import { COMMON_FORM_ACTIONS } from '@shared/config';
import { COMMON_SEARCH_FILTER_FIELDS_CONFIG } from '@shared/config/common-search-filter.config';
import {
  EDataType,
  ETableFilterMatchMode,
  ITableSearchFilterFormConfig,
  ITableSearchFilterInputFieldsConfig,
} from '@shared/types';
import { EXIT_TYPE_OPTIONS } from '@features/resignation-management/constants/resignation.constants';
import { FINAL_SETTLEMENT_STATUS_OPTIONS } from '../../constants/final-settlement.constants';
import { IFinalSettlementGetFormDto } from '../../types/final-settlement.dto';

const FIELDS: ITableSearchFilterInputFieldsConfig<
  IFinalSettlementGetFormDto & { globalSearch?: string }
> = {
  status: {
    fieldType: EDataType.SELECT,
    id: 'status',
    fieldName: 'status',
    label: 'Status',
    selectConfig: {
      optionsDropdown: FINAL_SETTLEMENT_STATUS_OPTIONS,
      showClearButton: true,
    },
    matchmode: ETableFilterMatchMode.EQUALS,
  },
  exitType: {
    fieldType: EDataType.SELECT,
    id: 'exitType',
    fieldName: 'exitType',
    label: 'Exit',
    selectConfig: {
      optionsDropdown: EXIT_TYPE_OPTIONS,
      showClearButton: true,
    },
    matchmode: ETableFilterMatchMode.EQUALS,
  },
  globalSearch: {
    ...COMMON_SEARCH_FILTER_FIELDS_CONFIG.globalSearch,
    hint: 'Search by employee name or code',
  },
};

export const SEARCH_FILTER_FINAL_SETTLEMENT_FORM_CONFIG: ITableSearchFilterFormConfig<IFinalSettlementGetFormDto> =
  {
    fields: FIELDS,
    buttons: {
      reset: { ...COMMON_FORM_ACTIONS.RESET },
      submit: { ...COMMON_FORM_ACTIONS.FILTER },
    },
  };
