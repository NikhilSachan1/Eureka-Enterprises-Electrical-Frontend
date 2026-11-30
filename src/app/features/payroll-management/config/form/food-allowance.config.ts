import { Validators } from '@angular/forms';
import {
  EDataType,
  EInputNumberMode,
  IFormConfig,
  IFormInputFieldsConfig,
} from '@shared/types';
import { APP_CONFIG } from '@core/config';
import { IFoodAllowanceUpdateFormDto } from '@features/payroll-management/types/payroll.dto';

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
