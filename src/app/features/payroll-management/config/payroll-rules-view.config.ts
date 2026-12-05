import { DEFAULT_BUTTON_CONFIG } from '@shared/config';
import { APP_CONFIG } from '@core/config';
import { CONFIGURATION_KEYS, ICONS, MODULE_NAMES } from '@shared/constants';
import {
  EButtonActionType,
  EButtonSeverity,
  EButtonSize,
  EButtonVariant,
  EDataType,
  EInputNumberMode,
  IButtonConfig,
  IFormConfig,
  IInputFieldsConfig,
  ITagConfig,
} from '@shared/types';
import { IPayrollRulesVersionPickerFormDto } from '@features/payroll-management/types/payroll.interface';

/** Status chip of a payroll rules version. */
export const PAYROLL_RULES_STATUS_TAG: Record<
  'CURRENT' | 'UPCOMING' | 'PAST',
  { label: string; config: ITagConfig }
> = {
  CURRENT: { label: 'Current', config: { severity: 'success', rounded: true } },
  UPCOMING: { label: 'Upcoming', config: { severity: 'info', rounded: true } },
  PAST: { label: 'Past', config: { severity: 'secondary', rounded: true } },
};

export const PAYROLL_RULES_ENABLED_TAG: Record<
  'on' | 'off',
  { label: string; config: ITagConfig }
> = {
  on: { label: 'Enabled', config: { severity: 'success', rounded: true } },
  off: { label: 'Disabled', config: { severity: 'secondary', rounded: true } },
};

const smallButton: Partial<IButtonConfig> = {
  ...DEFAULT_BUTTON_CONFIG,
  size: EButtonSize.SMALL,
  variant: EButtonVariant.OUTLINED,
};

export const PAYROLL_RULES_VERSION_BUTTONS: Record<
  'copy' | 'edit' | 'remove',
  Partial<IButtonConfig>
> = {
  copy: {
    ...smallButton,
    id: EButtonActionType.ADD,
    label: 'Copy as New Version',
    icon: ICONS.COMMON.COPY,
    severity: EButtonSeverity.SECONDARY,
    tooltip: 'Start a new version prefilled with these rules',
  },
  edit: {
    ...smallButton,
    id: EButtonActionType.EDIT,
    label: 'Edit',
    icon: ICONS.ACTIONS.PENCIL,
    severity: EButtonSeverity.SECONDARY,
    tooltip: 'Edit this upcoming version',
  },
  remove: {
    ...smallButton,
    id: EButtonActionType.DELETE,
    label: 'Remove',
    icon: ICONS.ACTIONS.TRASH,
    severity: EButtonSeverity.DANGER,
    tooltip: 'Remove this upcoming version',
  },
};

/** Sample monthly gross amounts offered in the calculation preview. */
export const PAYROLL_RULES_PREVIEW_SUBTITLE =
  'One full month under this version, for an employee with PF';

/** Preview beside the rules form: follows the values as they are typed. */
export const PAYROLL_RULES_FORM_PREVIEW_SUBTITLE =
  'Updates as you change the rules — one full month, for an employee with PF';

export const PAYROLL_RULES_PREVIEW_GROSS_PRESETS: readonly number[] = [
  15000, 25000, 40000,
];

/** Version picker: the shared paginated select over every payroll rules version. */
export const PAYROLL_RULES_VERSION_PICKER_FORM_CONFIG: IFormConfig<IPayrollRulesVersionPickerFormDto> =
  {
    fields: {
      version: {
        fieldType: EDataType.SELECT,
        id: 'payrollRulesVersion',
        fieldName: 'version',
        label: 'Rules Version',
        selectConfig: {
          optionLabel: 'label',
          optionValue: 'value',
          haveFilter: false,
          showClearButton: false,
          dynamicDropdown: {
            moduleName: MODULE_NAMES.PAYROLL,
            dropdownName: CONFIGURATION_KEYS.PAYROLL.RULES_VERSION_LIST,
          },
        },
      },
    },
  };

/** Monthly gross typed into the calculation preview (template-driven, no form). */
export const PAYROLL_RULES_PREVIEW_GROSS_FIELD: IInputFieldsConfig = {
  fieldType: EDataType.NUMBER,
  id: 'payrollRulesPreviewGross',
  fieldName: 'previewGross',
  label: 'Monthly Gross',
  numberConfig: {
    mode: EInputNumberMode.Currency,
    currency: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
    minimumBoundaryValue: 0,
    maximumFractionDigits: 0,
  },
} as IInputFieldsConfig;
