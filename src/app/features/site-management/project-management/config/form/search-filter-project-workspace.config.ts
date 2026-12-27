import { COMMON_FORM_ACTIONS } from '@shared/config';
import { COMMON_SEARCH_FILTER_FIELDS_CONFIG } from '@shared/config/common-search-filter.config';
import { CONFIGURATION_KEYS, MODULE_NAMES, ROUTES } from '@shared/constants';
import {
  EDataType,
  IFormButtonConfig,
  ITableSearchFilterFormConfig,
  ITableSearchFilterInputFieldsConfig,
} from '@shared/types';
import { IProjectWorkspaceSearchFilterFormDto } from '../../types/project.interface';
import { APP_PERMISSION } from '@core/constants';

type WorkspaceSearchFilterFieldConfig =
  ITableSearchFilterInputFieldsConfig<IProjectWorkspaceSearchFilterFormDto>[keyof IProjectWorkspaceSearchFilterFormDto] & {
    visibleOnTabs?: string[];
  };

type WorkspaceSearchFilterFieldsConfig = {
  [K in keyof IProjectWorkspaceSearchFilterFormDto]: WorkspaceSearchFilterFieldConfig;
};

const {
  GST_SUMMARY,
  TDS_SUMMARY,
  WORKSPACE_DOC,
  DAILY_PROGRESS,
  ALLOCATION_HISTORY,
} = ROUTES.SITE.PROJECT;
// PO tracker has its own search and step filters below the project; only the project shows here.
const ALL_DOC_TABS = Object.values(WORKSPACE_DOC).filter(
  tab => tab !== WORKSPACE_DOC.PO_TRACKER
);
const GST_TDS_AND_DOC_TABS = [GST_SUMMARY, TDS_SUMMARY, ...ALL_DOC_TABS];
const WORKSPACE_TABS_EXCEPT_PROFITABILITY = [
  DAILY_PROGRESS,
  ...GST_TDS_AND_DOC_TABS,
];

const SEARCH_FILTER_PROJECT_WORKSPACE_FORM_FIELDS_CONFIG: WorkspaceSearchFilterFieldsConfig =
  {
    projectName: {
      fieldType: EDataType.SELECT,
      id: 'projectName',
      fieldName: 'projectName',
      queryParamKey: 'projectId',
      label: 'Project Name',
      selectConfig: {
        dynamicDropdown: {
          moduleName: MODULE_NAMES.PROJECT,
          dropdownName: CONFIGURATION_KEYS.PROJECT.PROJECT_LIST,
        },
      },
    },
    companyName: {
      fieldType: EDataType.MULTI_SELECT,
      id: 'companyName',
      fieldName: 'companyName',
      label: 'Company Name',
      visibleOnTabs: ALL_DOC_TABS,
      permission: [APP_PERMISSION.UI.PROJECT.SEARCH_FILTER_COMPANY_NAME],
      multiSelectConfig: {
        dynamicDropdown: {
          moduleName: MODULE_NAMES.COMPANY,
          dropdownName: CONFIGURATION_KEYS.COMPANY.COMPANY_LIST,
        },
      },
    },
    contractorName: {
      fieldType: EDataType.MULTI_SELECT,
      id: 'contractorName',
      fieldName: 'contractorName',
      label: 'Contractor Name',
      visibleOnTabs: GST_TDS_AND_DOC_TABS,
      permission: [APP_PERMISSION.UI.PROJECT.SEARCH_FILTER_CONTRACTOR_NAME],
      multiSelectConfig: {
        dynamicDropdown: {
          moduleName: MODULE_NAMES.CONTRACTOR,
          dropdownName: CONFIGURATION_KEYS.CONTRACTOR.CONTRACTOR_LIST,
        },
      },
    },
    vendorName: {
      fieldType: EDataType.MULTI_SELECT,
      id: 'vendorName',
      fieldName: 'vendorName',
      label: 'Vendor Name',
      visibleOnTabs: GST_TDS_AND_DOC_TABS,
      permission: [APP_PERMISSION.UI.PROJECT.SEARCH_FILTER_VENDOR_NAME],
      multiSelectConfig: {
        dynamicDropdown: {
          moduleName: MODULE_NAMES.VENDOR,
          dropdownName: CONFIGURATION_KEYS.VENDOR.VENDOR_LIST,
        },
      },
    },
    approvalStatus: {
      fieldType: EDataType.MULTI_SELECT,
      id: 'approvalStatus',
      fieldName: 'approvalStatus',
      label: 'Approval Status',
      visibleOnTabs: [
        WORKSPACE_DOC.PO,
        WORKSPACE_DOC.ADVANCE_PAYMENT,
        WORKSPACE_DOC.JMC,
        WORKSPACE_DOC.INVOICE,
        WORKSPACE_DOC.PAYMENT_REQUEST,
      ],
      multiSelectConfig: {
        dynamicDropdown: {
          moduleName: MODULE_NAMES.FINANCIAL,
          dropdownName:
            CONFIGURATION_KEYS.PROJECT.PROJECT_DOCUMENT_APPROVAL_STATUSES,
        },
      },
    },
    dateRange: {
      ...COMMON_SEARCH_FILTER_FIELDS_CONFIG.dateRange,
      label: 'start - end date',
      // On allocation history it finds who was on the project at any time in the range.
      visibleOnTabs: [
        ...WORKSPACE_TABS_EXCEPT_PROFITABILITY.filter(
          tab => tab !== WORKSPACE_DOC.PAYMENT_REQUEST
        ),
        ALLOCATION_HISTORY,
      ],
      dateConfig: {
        ...COMMON_SEARCH_FILTER_FIELDS_CONFIG.dateRange.dateConfig,
        maxDate: new Date(),
      },
    },
    search: {
      fieldType: EDataType.TEXT,
      id: 'search',
      fieldName: 'search',
      label: 'Search By PO Number',
      visibleOnTabs: ALL_DOC_TABS.filter(
        tab => tab !== WORKSPACE_DOC.PAYMENT_REQUEST
      ),
    },
  };

const SEARCH_FILTER_PROJECT_WORKSPACE_FORM_BUTTONS_CONFIG: IFormButtonConfig = {
  reset: {
    ...COMMON_FORM_ACTIONS.RESET,
  },
  submit: {
    ...COMMON_FORM_ACTIONS.FILTER,
  },
};

export const SEARCH_FILTER_PROJECT_WORKSPACE_FORM_CONFIG: ITableSearchFilterFormConfig<IProjectWorkspaceSearchFilterFormDto> =
  {
    fields: SEARCH_FILTER_PROJECT_WORKSPACE_FORM_FIELDS_CONFIG,
    buttons: SEARCH_FILTER_PROJECT_WORKSPACE_FORM_BUTTONS_CONFIG,
  };
