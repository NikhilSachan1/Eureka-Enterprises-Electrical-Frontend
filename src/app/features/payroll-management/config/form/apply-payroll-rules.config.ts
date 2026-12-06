import { Validators } from '@angular/forms';
import { EDataType, IFormConfig, IFormInputFieldsConfig } from '@shared/types';
import { IPayrollRulesApplyFormDto } from '@features/payroll-management/types/payroll.dto';

const APPLY_PAYROLL_RULES_FIELDS_CONFIG: IFormInputFieldsConfig<IPayrollRulesApplyFormDto> =
  {
    effectiveFrom: {
      fieldType: EDataType.DATE,
      id: 'payrollRulesEffectiveFrom',
      fieldName: 'effectiveFrom',
      label: 'Revised structures effective from',
      dateConfig: {
        minDate: new Date(),
      },
      validators: [Validators.required],
    },
  };

/** The form for one rules version: dates limited to the days that version is in force (from today on). */
export function buildApplyPayrollRulesFormConfig(
  minDate: Date,
  maxDate: Date | null
): IFormConfig<IPayrollRulesApplyFormDto> {
  const field = APPLY_PAYROLL_RULES_FIELDS_CONFIG.effectiveFrom;
  return {
    fields: {
      ...APPLY_PAYROLL_RULES_FIELDS_CONFIG,
      effectiveFrom: {
        ...field,
        dateConfig: {
          ...field.dateConfig,
          minDate,
          ...(maxDate ? { maxDate } : {}),
        },
      },
    },
  };
}
