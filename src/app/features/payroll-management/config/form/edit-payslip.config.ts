import { APP_CONFIG } from '@core/config';
import { EDataType, EInputNumberMode } from '@shared/types';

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
  { key: 'professionalTax', label: 'Professional Tax', section: 'deductions' },
  { key: 'tds', label: 'TDS', section: 'deductions' },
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
