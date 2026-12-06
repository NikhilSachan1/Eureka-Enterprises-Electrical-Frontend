import { CONFIRMATION_DIALOG_CONFIG } from '@shared/config';
import { ICONS } from '@shared/constants';
import { EButtonActionType, IDialogActionConfig } from '@shared/types';
import { EditFoodAllowanceComponent } from '../../components/food-allowance/edit-food-allowance/edit-food-allowance.component';
import { UpdateCompanyFoodAllowanceComponent } from '../../components/food-allowance/update-company-food-allowance/update-company-food-allowance.component';

export const FOOD_ALLOWANCE_DIALOG_CONFIG_MAP: Record<
  string,
  IDialogActionConfig
> = {
  [EButtonActionType.EDIT]: {
    dialogConfig: {
      ...CONFIRMATION_DIALOG_CONFIG,
      header: 'Edit Food Allowance',
      icon: ICONS.ACTIONS.PENCIL,
      message: 'Set a custom monthly food allowance for this employee.',
      labels: {
        actionWord: 'save',
        singleLabel: 'Save',
      },
    },
    dynamicComponent: EditFoodAllowanceComponent,
  },
};

export const COMPANY_FOOD_ALLOWANCE_DIALOG_CONFIG: IDialogActionConfig = {
  dialogConfig: {
    ...CONFIRMATION_DIALOG_CONFIG,
    header: 'Update Company Food Allowance',
    icon: ICONS.ACTIONS.PENCIL,
    message:
      'Set the monthly amount paid to every employee who does not have their own amount.',
    labels: {
      actionWord: 'update',
      singleLabel: 'Update',
    },
  },
  dynamicComponent: UpdateCompanyFoodAllowanceComponent,
};
