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
};

export const DROPDOWN_OPTION_KIND_COPY: Record<
  EDropdownOptionKind,
  IDropdownOptionKindCopy
> = {
  [EDropdownOptionKind.BANK]: {
    header: 'Add bank',
    fieldLabel: 'Bank Name',
    placeholderHint:
      'Write the full name, e.g. "Saraswat Co-operative Bank". It is added to every bank name list.',
  },
  [EDropdownOptionKind.CITY]: {
    header: 'Add city',
    fieldLabel: 'City Name',
    placeholderHint:
      'It is added under the state below and shows in every city list for that state.',
    parentMissingMessage: 'Select the state first, then add its city.',
  },
};

export const DROPDOWN_OPTION_LABEL_LIMITS = {
  MIN: 2,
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

/** The small dialog an "Add bank" / "Add city" footer opens (over a page or a drawer). */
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
