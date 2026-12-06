import { APP_CONFIG } from '@core/config';
import {
  EDataType,
  EInputNumberMode,
  IInputFieldsConfig,
  ITagConfig,
} from '@shared/types';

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

/** Sample monthly gross amounts offered in the calculation preview. */
export const PAYROLL_RULES_PREVIEW_SUBTITLE =
  'One full month under this version, for an employee with PF';

/** Preview beside the rules form: follows the values as they are typed. */
export const PAYROLL_RULES_FORM_PREVIEW_SUBTITLE =
  'Updates as you change the rules — one full month, for an employee with PF';

export const PAYROLL_RULES_PREVIEW_GROSS_PRESETS: readonly number[] = [
  15000, 25000, 40000,
];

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
