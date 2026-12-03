import { APP_CONFIG } from '@core/config';
import {
  EDataType,
  EFieldSize,
  EInputNumberMode,
  IFormConfig,
  IFormInputFieldsConfig,
  IInputFieldsConfig,
} from '@shared/types';
import {
  IEditPayslipField,
  IEditPayslipUIFormDto,
} from '@features/payroll-management/types/payroll.interface';

export const EDIT_PAYSLIP_FIELDS: IEditPayslipField[] = [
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
  { key: 'employeePf', label: 'PF (Employee)', section: 'deductions' },
  { key: 'esic', label: 'ESIC (Employee)', section: 'deductions' },
];

const amountField = (field: IEditPayslipField): IInputFieldsConfig =>
  ({
    fieldType: EDataType.NUMBER,
    id: `payslip-${field.key}`,
    fieldName: field.key,
    // Row label is drawn by the popup itself; the input stays compact on the right.
    label: '',
    showStandardLabel: true,
    fieldSize: EFieldSize.Small,
    numberConfig: {
      mode: EInputNumberMode.Currency,
      currency: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
      minimumBoundaryValue: 0,
      maximumFractionDigits: 2,
    },
  }) as IInputFieldsConfig;

const EDIT_PAYSLIP_FORM_FIELDS_CONFIG = {
  ...Object.fromEntries(
    EDIT_PAYSLIP_FIELDS.map(field => [field.key, amountField(field)])
  ),
  remarks: {
    fieldType: EDataType.TEXT_AREA,
    id: 'payslip-edit-remarks',
    fieldName: 'remarks',
    // Title is drawn by the popup next to the changed-amounts count.
    label: '',
    showStandardLabel: true,
    placeholder:
      'Why are these amounts being changed? e.g. arrears for last month, PF opted out…',
  },
} as IFormInputFieldsConfig<IEditPayslipUIFormDto>;

export const EDIT_PAYSLIP_FORM_CONFIG: IFormConfig<IEditPayslipUIFormDto> = {
  fields: EDIT_PAYSLIP_FORM_FIELDS_CONFIG,
};
