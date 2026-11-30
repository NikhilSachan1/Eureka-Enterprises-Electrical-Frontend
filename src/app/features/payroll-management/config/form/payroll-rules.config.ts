import { Validators } from '@angular/forms';
import { APP_CONFIG } from '@core/config';
import { COMMON_FORM_ACTIONS, DEFAULT_BUTTON_CONFIG } from '@shared/config';
import { ICONS } from '@shared/constants';
import {
  EButtonActionType,
  EButtonSeverity,
  EButtonVariant,
  EDataType,
  EInputNumberMode,
  IFormButtonConfig,
  IFormConfig,
  IFormInputFieldsConfig,
  IInputFieldsConfig,
} from '@shared/types';
import { IPayrollRulesUiFormDto } from '@features/payroll-management/types/payroll.interface';

const percentField = (
  id: keyof IPayrollRulesUiFormDto & string,
  label: string,
  hint: string
): Partial<IInputFieldsConfig> => ({
  fieldType: EDataType.NUMBER,
  id,
  fieldName: id,
  label,
  hint,
  numberConfig: {
    mode: EInputNumberMode.Decimal,
    suffix: ' %',
    minimumBoundaryValue: 0,
    maximumBoundaryValue: 100,
    maximumFractionDigits: 2,
  },
  validators: [Validators.required, Validators.min(0), Validators.max(100)],
});

const rupeeField = (
  id: keyof IPayrollRulesUiFormDto & string,
  label: string,
  hint: string
): Partial<IInputFieldsConfig> => ({
  fieldType: EDataType.NUMBER,
  id,
  fieldName: id,
  label,
  hint,
  numberConfig: {
    mode: EInputNumberMode.Currency,
    currency: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
    minimumBoundaryValue: 0,
    maximumFractionDigits: 0,
  },
  validators: [Validators.required, Validators.min(0)],
});

const enabledField = (
  id: keyof IPayrollRulesUiFormDto & string,
  optionLabel: string
): Partial<IInputFieldsConfig> => ({
  fieldType: EDataType.CHECKBOX,
  id,
  fieldName: id,
  label: '',
  defaultValue: true,
  checkboxConfig: {
    options: [{ label: optionLabel, value: 'enabled' }],
    binary: true,
  },
});

const slabPercentColumn = (
  label: string,
  hint: string
): Partial<IInputFieldsConfig> => ({
  fieldType: EDataType.NUMBER,
  label,
  hint,
  showStandardLabel: true,
  columnWidth: 'minmax(7rem, 1fr)',
  numberConfig: {
    mode: EInputNumberMode.Decimal,
    suffix: ' %',
    minimumBoundaryValue: 0,
    maximumBoundaryValue: 100,
    maximumFractionDigits: 2,
  },
  validators: [Validators.required, Validators.min(0), Validators.max(100)],
});

const PAYROLL_RULES_FORM_FIELDS_CONFIG: IFormInputFieldsConfig<IPayrollRulesUiFormDto> =
  {
    slabs: {
      fieldType: EDataType.LINE_ITEMS,
      id: 'slabs',
      fieldName: 'slabs',
      label: 'Salary Split',
      lineItemsConfig: {
        title: 'Slabs by monthly gross salary',
        minRows: 1,
        addButton: {
          ...DEFAULT_BUTTON_CONFIG,
          id: EButtonActionType.ADD,
          label: 'Add slab',
          tooltip: 'Add a gross salary slab',
          icon: ICONS.COMMON.PLUS,
          variant: EButtonVariant.OUTLINED,
        },
        removeButton: {
          ...DEFAULT_BUTTON_CONFIG,
          id: EButtonActionType.DELETE,
          label: '',
          tooltip: 'Remove slab',
          icon: ICONS.ACTIONS.TRASH,
          severity: EButtonSeverity.DANGER,
          variant: EButtonVariant.TEXT,
        },
        fields: {
          upTo: {
            fieldType: EDataType.NUMBER,
            label: 'Monthly Gross Up To',
            hint: "Highest monthly gross salary this slab covers. It starts just above the previous slab's amount. Leave it empty on the top slab, which covers every gross above the others.",
            showStandardLabel: true,
            placeholder: 'Empty = above all',
            columnWidth: 'minmax(12rem, 1.6fr)',
            numberConfig: {
              mode: EInputNumberMode.Currency,
              currency: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
              minimumBoundaryValue: 0,
              maximumFractionDigits: 0,
            },
          },
          basicPercent: slabPercentColumn(
            'Basic',
            'Percent of monthly gross paid as Basic. PF is calculated on Basic.'
          ),
          hraPercent: slabPercentColumn(
            'HRA',
            'Percent of monthly gross paid as House Rent Allowance.'
          ),
          specialAllowancePercent: slabPercentColumn(
            'Special Allowance',
            'Percent of monthly gross paid as Special Allowance. Basic + HRA + Special must add up to 100%.'
          ),
        },
      },
    },

    pfEnabled: enabledField('pfEnabled', 'Deduct PF'),
    pfEmployeeRate: percentField(
      'pfEmployeeRate',
      'Employee Share',
      "Percent of Basic, up to the PF salary limit, cut from the employee's salary every month."
    ),
    pfEmployerEpfRate: percentField(
      'pfEmployerEpfRate',
      'Company Share to PF Account (EPF)',
      "Percent of Basic, up to the PF salary limit, the company pays into the employee's PF account."
    ),
    pfEmployerEpsRate: percentField(
      'pfEmployerEpsRate',
      'Company Share to Pension (EPS)',
      'Percent of Basic, up to the pension salary limit, the company pays into the employee pension scheme.'
    ),
    pfWageCeiling: rupeeField(
      'pfWageCeiling',
      'PF Salary Limit',
      'PF is calculated on Basic up to this amount. 0 means on the full Basic.'
    ),
    pfEpsWageCeiling: rupeeField(
      'pfEpsWageCeiling',
      'Pension Salary Limit',
      'Highest amount the pension (EPS) part is calculated on.'
    ),

    esicEnabled: enabledField('esicEnabled', 'Deduct ESIC'),
    esicEmployeeRate: percentField(
      'esicEmployeeRate',
      'Employee Share',
      "Percent of monthly gross cut from the employee's salary."
    ),
    esicEmployerRate: percentField(
      'esicEmployerRate',
      'Company Share',
      'Percent of monthly gross the company pays on top of the salary.'
    ),
    esicGrossThreshold: rupeeField(
      'esicGrossThreshold',
      'Eligibility Salary Limit',
      'ESIC applies only to employees whose monthly gross is this amount or less.'
    ),

    effectiveFrom: {
      fieldType: EDataType.DATE,
      id: 'effectiveFrom',
      fieldName: 'effectiveFrom',
      label: 'Rules Apply From',
      hint: "Date these rules start. A month's payroll uses the rules in force on the 1st of that month.",
      dateConfig: {
        minDate: new Date(),
      },
      validators: [Validators.required],
    },
  };

const PAYROLL_RULES_FORM_BUTTONS_CONFIG: IFormButtonConfig = {
  reset: {
    ...COMMON_FORM_ACTIONS.RESET,
  },
  submit: {
    ...COMMON_FORM_ACTIONS.SUBMIT,
    label: 'Save Version',
    tooltip: 'Save this payroll rules version',
  },
};

export const PAYROLL_RULES_FORM_CONFIG: IFormConfig<IPayrollRulesUiFormDto> = {
  fields: PAYROLL_RULES_FORM_FIELDS_CONFIG,
  buttons: PAYROLL_RULES_FORM_BUTTONS_CONFIG,
};
