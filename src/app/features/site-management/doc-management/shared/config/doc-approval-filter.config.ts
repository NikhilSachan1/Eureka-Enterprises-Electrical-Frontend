import { DEFAULT_MULTI_SELECT_INPUT_FIELD_CONFIG } from '@shared/config/input-field.config';
import { CONFIGURATION_KEYS, MODULE_NAMES } from '@shared/constants';
import { EDataType, IInputFieldsConfig } from '@shared/types';

/** Approval status filter in a document list's own header (PO, advance, JMC, invoice, request). */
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
