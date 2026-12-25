import { Validators } from '@angular/forms';
import { CONFIGURATION_KEYS, ICONS } from '@shared/constants';
import {
  EButtonActionType,
  EButtonSeverity,
  EDataType,
  EDialogSize,
  EDropdownOptionKind,
  IDialogActionConfig,
  IDropdownOptionAddFormDto,
  IDropdownOptionKindCopy,
  IFormConfig,
} from '@shared/types';

/** Configuration key each kind writes to, so its dropdowns reload after an addition. */
export const DROPDOWN_OPTION_CONFIGURATION_KEY: Record<
  EDropdownOptionKind,
  string
> = {
  [EDropdownOptionKind.BANK]: CONFIGURATION_KEYS.EMPLOYEE.BANK_NAMES,
  [EDropdownOptionKind.CITY]: CONFIGURATION_KEYS.GEOGRAPHY.LOCATION,
  [EDropdownOptionKind.DESIGNATION]: CONFIGURATION_KEYS.EMPLOYEE.DESIGNATIONS,
  [EDropdownOptionKind.DEGREE]: CONFIGURATION_KEYS.EMPLOYEE.DEGREES,
  [EDropdownOptionKind.BRANCH]: CONFIGURATION_KEYS.EMPLOYEE.BRANCHES,
  [EDropdownOptionKind.PO_UNIT]: CONFIGURATION_KEYS.PURCHASE_ORDER.UNITS,
  [EDropdownOptionKind.PROJECT_WORK_TYPE]:
    CONFIGURATION_KEYS.PROJECT.PROJECT_WORK_TYPES,
  [EDropdownOptionKind.PROJECT_TYPE]: CONFIGURATION_KEYS.PROJECT.PROJECT_TYPES,
  [EDropdownOptionKind.VEHICLE_SERVICE_TYPE]:
    CONFIGURATION_KEYS.VEHICLE.SERVICE_TYPE_LIST,
  [EDropdownOptionKind.ASSET_CATEGORY]: CONFIGURATION_KEYS.ASSET.CATEGORY_LIST,
};

export const DROPDOWN_OPTION_KIND_COPY: Record<
  EDropdownOptionKind,
  IDropdownOptionKindCopy
> = {
  [EDropdownOptionKind.BANK]: {
    header: 'Add bank',
    itemName: 'bank',
    fieldLabel: 'Bank Name',
    placeholderHint:
      'Write the full name, e.g. "Saraswat Co-operative Bank". It is added to every bank name list.',
  },
  [EDropdownOptionKind.CITY]: {
    header: 'Add city',
    itemName: 'city',
    fieldLabel: 'City Name',
    placeholderHint:
      'It is added under the state below and shows in every city list for that state.',
    parentMissingMessage: 'Select the state first, then add its city.',
  },
  [EDropdownOptionKind.DESIGNATION]: {
    header: 'Add designation',
    itemName: 'designation',
    fieldLabel: 'Designation',
    placeholderHint:
      'E.g. "Site Supervisor". It shows in the employee, job opening and offer forms.',
  },
  [EDropdownOptionKind.DEGREE]: {
    header: 'Add degree',
    itemName: 'degree',
    fieldLabel: 'Degree',
    placeholderHint:
      'Write it as it should show, e.g. "M.Pharm". It is saved exactly as typed.',
  },
  [EDropdownOptionKind.BRANCH]: {
    header: 'Add branch',
    itemName: 'branch',
    fieldLabel: 'Branch',
    placeholderHint: 'E.g. "Civil Engineering". It shows in every branch list.',
  },
  [EDropdownOptionKind.PO_UNIT]: {
    header: 'Add unit',
    itemName: 'unit',
    fieldLabel: 'Unit',
    placeholderHint:
      'Saved exactly as typed, so "m" and "M" are different units, e.g. "kVA", "Sqm".',
  },
  [EDropdownOptionKind.PROJECT_WORK_TYPE]: {
    header: 'Add work type',
    itemName: 'work type',
    fieldLabel: 'Work Type',
    placeholderHint:
      'E.g. "Cable Laying". It shows in the project and daily status report forms.',
  },
  [EDropdownOptionKind.PROJECT_TYPE]: {
    header: 'Add project type',
    itemName: 'project type',
    fieldLabel: 'Project Type',
    placeholderHint:
      'E.g. "Solar". Only Civil has its own PO rules, so a new type gets none; it shows without an icon.',
  },
  [EDropdownOptionKind.VEHICLE_SERVICE_TYPE]: {
    header: 'Add service type',
    itemName: 'service type',
    fieldLabel: 'Service Type',
    placeholderHint:
      'E.g. "Tyre Change". It does not restart the next-service-due count; change that from Configuration if needed.',
  },
  [EDropdownOptionKind.ASSET_CATEGORY]: {
    header: 'Add category',
    itemName: 'category',
    fieldLabel: 'Category',
    placeholderHint:
      'E.g. "Power Tool". It shows in every asset category list.',
  },
};

export const DROPDOWN_OPTION_LABEL_LIMITS = {
  MIN: 1,
  MAX: 80,
} as const;

export function buildAddDropdownOptionFormConfig(
  kind: EDropdownOptionKind
): IFormConfig<IDropdownOptionAddFormDto> {
  return {
    fields: {
      label: {
        id: `add-dropdown-option-${kind.toLowerCase()}`,
        fieldName: 'label',
        label: DROPDOWN_OPTION_KIND_COPY[kind].fieldLabel,
        fieldType: EDataType.TEXT,
        validators: [
          Validators.required,
          Validators.minLength(DROPDOWN_OPTION_LABEL_LIMITS.MIN),
          Validators.maxLength(DROPDOWN_OPTION_LABEL_LIMITS.MAX),
        ],
      },
    },
  };
}

/** The small dialog an "Add …" dropdown footer opens (over a page or a drawer). */
export function buildAddDropdownOptionDialogConfig(
  header: string,
  dynamicComponent: IDialogActionConfig['dynamicComponent']
): IDialogActionConfig {
  return {
    dialogConfig: {
      header,
      message: '',
      icon: ICONS.COMMON.PLUS,
      size: EDialogSize.SMALL,
      acceptButtonProps: {
        label: 'Add',
        id: EButtonActionType.ADD,
        icon: ICONS.COMMON.PLUS,
        severity: EButtonSeverity.PRIMARY,
      },
      rejectButtonProps: {
        label: 'Cancel',
        id: EButtonActionType.CANCEL,
        icon: ICONS.ACTIONS.TIMES,
        severity: EButtonSeverity.DANGER,
      },
    },
    dynamicComponent,
  };
}
