import { COMMON_FORM_ACTIONS } from '@shared/config';
import { COMMON_SEARCH_FILTER_FIELDS_CONFIG } from '@shared/config/common-search-filter.config';
import { DEFAULT_MULTI_SELECT_INPUT_FIELD_CONFIG } from '@shared/config/input-field.config';
import {
  CONFIGURATION_KEYS,
  DOC_TAB_SEARCH_QUERY_KEY,
  docTabFilterQueryKey,
  MODULE_NAMES,
} from '@shared/constants';
import {
  EDataType,
  ETableFilterMatchMode,
  IInputFieldsConfig,
  ITableSearchFilterFormConfig,
} from '@shared/types';

/** Search box field of a workspace document list's search & filter bar. */
export const DOC_LIST_SEARCH_FIELD = 'globalSearch';

/** Name the lists' Filters panel state is kept under, apart from the workspace's own bar. */
export const DOC_LIST_SEARCH_FILTER_SCOPE = 'doc-list';

/** Approval status filter of a document list (PO, advance, JMC, invoice, request, loss). */
export const DOC_APPROVAL_FILTER_FIELD_CONFIG = {
  ...DEFAULT_MULTI_SELECT_INPUT_FIELD_CONFIG,
  fieldType: EDataType.MULTI_SELECT,
  id: 'approvalStatus',
  fieldName: 'approvalStatus',
  label: 'Approval Status',
  multiSelectConfig: {
    ...DEFAULT_MULTI_SELECT_INPUT_FIELD_CONFIG.multiSelectConfig,
    dynamicDropdown: {
      moduleName: MODULE_NAMES.FINANCIAL,
      dropdownName:
        CONFIGURATION_KEYS.PROJECT.PROJECT_DOCUMENT_APPROVAL_STATUSES,
    },
  },
} as IInputFieldsConfig;

/**
 * A workspace document list's search & filter bar: the search box (with `searchHint`), then
 * `fields` in the Filters panel, with Reset / Filter. All of it is kept in the URL under the
 * tab's own keys, so a refresh, Back or a shared link opens the same list.
 */
export function buildDocListSearchFilterConfig(
  searchHint: string,
  fields: IInputFieldsConfig[]
): ITableSearchFilterFormConfig {
  return {
    fields: {
      ...Object.fromEntries(
        fields.map(field => [
          field.fieldName,
          {
            ...field,
            matchmode: ETableFilterMatchMode.IN,
            queryParamKey: docTabFilterQueryKey(field.fieldName),
          },
        ])
      ),
      [DOC_LIST_SEARCH_FIELD]: {
        ...COMMON_SEARCH_FILTER_FIELDS_CONFIG.globalSearch,
        hint: searchHint,
        queryParamKey: DOC_TAB_SEARCH_QUERY_KEY,
      },
    },
    buttons: {
      reset: { ...COMMON_FORM_ACTIONS.RESET },
      submit: { ...COMMON_FORM_ACTIONS.FILTER },
    },
  };
}
