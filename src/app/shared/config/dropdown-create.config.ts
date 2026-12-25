/**
 * "Add …" footers for configuration-list dropdowns of forms (bank, city, designation, unit…).
 * Not exported from the `@shared/config` barrel: it imports a component, and the input field
 * that renders the footer itself imports that barrel. Import it by path.
 */
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { AddDropdownOptionComponent } from '@shared/components/add-dropdown-option/add-dropdown-option.component';
import {
  EDropdownCreatePresentation,
  EDropdownOptionKind,
  IDropdownCreateSpec,
  ISelectFieldConfig,
} from '@shared/types';
import { DROPDOWN_OPTION_KIND_COPY } from './dropdown-option.config';

function buildAddOptionSpec(
  kind: EDropdownOptionKind,
  extra: Partial<IDropdownCreateSpec> = {}
): IDropdownCreateSpec {
  const { header } = DROPDOWN_OPTION_KIND_COPY[kind];
  return {
    component: AddDropdownOptionComponent,
    presentation: EDropdownCreatePresentation.DIALOG,
    actionLabel: header,
    header,
    permission: APP_PERMISSION.CONFIGURATION.ADD_OPTION,
    componentInputs: { kind },
    ...extra,
  };
}

export const ADD_BANK_NAME_CREATE_SPEC = buildAddOptionSpec(
  EDropdownOptionKind.BANK
);

export const ADD_CITY_CREATE_SPEC = buildAddOptionSpec(
  EDropdownOptionKind.CITY,
  { parentRequiredReason: 'Select the state first' }
);

export const ADD_DESIGNATION_CREATE_SPEC = buildAddOptionSpec(
  EDropdownOptionKind.DESIGNATION
);

export const ADD_DEGREE_CREATE_SPEC = buildAddOptionSpec(
  EDropdownOptionKind.DEGREE
);

export const ADD_BRANCH_CREATE_SPEC = buildAddOptionSpec(
  EDropdownOptionKind.BRANCH
);

export const ADD_PO_UNIT_CREATE_SPEC = buildAddOptionSpec(
  EDropdownOptionKind.PO_UNIT
);

export const ADD_PROJECT_WORK_TYPE_CREATE_SPEC = buildAddOptionSpec(
  EDropdownOptionKind.PROJECT_WORK_TYPE
);

export const ADD_PROJECT_TYPE_CREATE_SPEC = buildAddOptionSpec(
  EDropdownOptionKind.PROJECT_TYPE
);

export const ADD_VEHICLE_SERVICE_TYPE_CREATE_SPEC = buildAddOptionSpec(
  EDropdownOptionKind.VEHICLE_SERVICE_TYPE
);

export const ADD_ASSET_CATEGORY_CREATE_SPEC = buildAddOptionSpec(
  EDropdownOptionKind.ASSET_CATEGORY
);

/**
 * City as a dropdown of the selected state's cities. The value is the city's label: records saved
 * while City was a free-text autocomplete hold the title-case label, so edit forms still match.
 */
export const CITY_BY_STATE_SELECT_CONFIG: Partial<ISelectFieldConfig> = {
  dependentDropdown: {
    dependsOnField: 'state',
    dependsOnFieldLabel: 'State',
    optionsProviderMethod: 'getCitiesByState',
  },
  optionLabel: 'label',
  optionValue: 'label',
  haveFilter: true,
  filterBy: 'label',
  showClearButton: true,
};
