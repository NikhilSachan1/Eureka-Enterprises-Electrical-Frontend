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

export const APPLY_PAYROLL_RULES_FORM_CONFIG: IFormConfig<IPayrollRulesApplyFormDto> =
  {
    fields: APPLY_PAYROLL_RULES_FIELDS_CONFIG,
  };
