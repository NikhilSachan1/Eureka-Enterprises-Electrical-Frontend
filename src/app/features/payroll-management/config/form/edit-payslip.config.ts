import { APP_CONFIG } from '@core/config';
import { COMMON_FORM_ACTIONS } from '@shared/config';
import {
  EDataType,
  EInputNumberMode,
  IButtonConfig,
  IInputFieldsConfig,
} from '@shared/types';

export interface IEditPayslipField {
  key: string;
  label: string;
  section: 'earnings' | 'deductions';
  /** If true, show it only when value > 0 (or when overridden). */
  hideIfZero?: boolean;
}

export const EDIT_PAYSLIP_FIELDS: IEditPayslipField[] = [
  // ── Earnings ──────────────────────────────────────────────────────
  { key: 'basicProrated', label: 'Basic', section: 'earnings' },
  { key: 'hraProrated', label: 'HRA', section: 'earnings' },
  {
    key: 'conveyanceAllowanceProrated',
    label: 'Conveyance',
    section: 'earnings',
    hideIfZero: true,
  },
  {
    key: 'medicalAllowanceProrated',
    label: 'Medical',
    section: 'earnings',
    hideIfZero: true,
  },
  {
    key: 'specialAllowanceProrated',
    label: 'Special Allowance',
    section: 'earnings',
  },
  {
    key: 'holidayBonus',
    label: 'Holiday Bonus',
    section: 'earnings',
    hideIfZero: true,
  },
  // ── Deductions ────────────────────────────────────────────────────
  { key: 'employeePf', label: 'PF (Employee)', section: 'deductions' },
  { key: 'esic', label: 'ESIC (Employee)', section: 'deductions' },
  {
    key: 'lopAmount',
    label: 'LOP Amount',
    section: 'deductions',
    hideIfZero: true,
  },
];

export const CURRENCY_INPUT_CONFIG = {
  fieldType: EDataType.NUMBER,
  numberConfig: {
    mode: EInputNumberMode.Currency,
    currency: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
  },
};

/** Shared input config of each editable payslip amount, keyed by field. */
export const EDIT_PAYSLIP_FIELD_CONFIGS: Record<string, IInputFieldsConfig> =
  Object.fromEntries(
    EDIT_PAYSLIP_FIELDS.map(field => [
      field.key,
      {
        fieldType: EDataType.NUMBER,
        id: `payslip-${field.key}`,
        fieldName: field.key,
        label: field.label,
        numberConfig: {
          mode: EInputNumberMode.Currency,
          currency: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
          minimumBoundaryValue: 0,
          maximumFractionDigits: 2,
        },
      } as IInputFieldsConfig,
    ])
  );

export const EDIT_PAYSLIP_SAVE_BUTTON: Partial<IButtonConfig> = {
  ...COMMON_FORM_ACTIONS.SUBMIT,
  label: 'Save Changes',
  tooltip: 'Save the edited payslip amounts',
};
