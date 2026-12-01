import { Validators } from '@angular/forms';
import {
  EDataType,
  EInputNumberMode,
  IFormConfig,
  IFormInputFieldsConfig,
} from '@shared/types';
import { APP_CONFIG } from '@core/config';
import {
  ICompanyFoodAllowanceUpdateFormDto,
  IFoodAllowanceUpdateFormDto,
} from '@features/payroll-management/types/payroll.dto';

export const FOOD_ALLOWANCE_INLINE_FIELD_CONFIG: IFormInputFieldsConfig<IFoodAllowanceUpdateFormDto> =
  {
    amount: {
      id: 'foodAllowanceAmount',
      fieldName: 'amount',
      label: 'Monthly Amount',
      placeholder: 'Amount',
      fieldType: EDataType.NUMBER,
      numberConfig: {
        mode: EInputNumberMode.Currency,
        currency: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
        minimumBoundaryValue: 0,
      },
      validators: [Validators.required, Validators.min(0)],
    },
  };

export const FOOD_ALLOWANCE_INLINE_FORM_CONFIG: IFormConfig<IFoodAllowanceUpdateFormDto> =
  {
    fields: FOOD_ALLOWANCE_INLINE_FIELD_CONFIG,
  };

const COMPANY_FOOD_ALLOWANCE_FIELDS_CONFIG: IFormInputFieldsConfig<ICompanyFoodAllowanceUpdateFormDto> =
  {
    amount: {
      id: 'companyFoodAllowanceAmount',
      fieldName: 'amount',
      label: 'New Monthly Amount',
      hint: 'Paid to every employee who does not have their own amount.',
      fieldType: EDataType.NUMBER,
      numberConfig: {
        mode: EInputNumberMode.Currency,
        currency: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
        minimumBoundaryValue: 0,
      },
      validators: [Validators.required, Validators.min(0)],
    },
    effectiveFrom: {
      fieldType: EDataType.DATE,
      id: 'companyFoodAllowanceEffectiveFrom',
      fieldName: 'effectiveFrom',
      label: 'Applies From',
      hint: 'Daily credits use the new amount from this date.',
      dateConfig: {
        minDate: new Date(),
      },
      validators: [Validators.required],
    },
  };

export const COMPANY_FOOD_ALLOWANCE_FORM_CONFIG: IFormConfig<ICompanyFoodAllowanceUpdateFormDto> =
  {
    fields: COMPANY_FOOD_ALLOWANCE_FIELDS_CONFIG,
  };
