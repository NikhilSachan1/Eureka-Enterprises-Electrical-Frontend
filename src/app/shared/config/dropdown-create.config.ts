/**
 * "Add bank" / "Add city" footers for the bank name and city dropdowns of forms.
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

export const ADD_BANK_NAME_CREATE_SPEC: IDropdownCreateSpec = {
  component: AddDropdownOptionComponent,
  presentation: EDropdownCreatePresentation.DIALOG,
  actionLabel: DROPDOWN_OPTION_KIND_COPY[EDropdownOptionKind.BANK].header,
  header: DROPDOWN_OPTION_KIND_COPY[EDropdownOptionKind.BANK].header,
  permission: APP_PERMISSION.CONFIGURATION.ADD_OPTION,
  componentInputs: { kind: EDropdownOptionKind.BANK },
};

export const ADD_CITY_CREATE_SPEC: IDropdownCreateSpec = {
  component: AddDropdownOptionComponent,
  presentation: EDropdownCreatePresentation.DIALOG,
  actionLabel: DROPDOWN_OPTION_KIND_COPY[EDropdownOptionKind.CITY].header,
  header: DROPDOWN_OPTION_KIND_COPY[EDropdownOptionKind.CITY].header,
  permission: APP_PERMISSION.CONFIGURATION.ADD_OPTION,
  componentInputs: { kind: EDropdownOptionKind.CITY },
  parentRequiredReason: 'Select the state first',
};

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
