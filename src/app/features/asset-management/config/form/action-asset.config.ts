import { Validators } from '@angular/forms';
import { APP_CONFIG } from '@core/config';
import { IActionAssetUIFormDto } from '@features/asset-management/types/asset.dto';
import { IActionAssetDialogFormDto } from '@features/asset-management/types/asset.interface';
import { CONFIGURATION_KEYS, MODULE_NAMES } from '@shared/constants';
import {
  EButtonActionType,
  EDataType,
  IFormConfig,
  IFormInputFieldsConfig,
  IOptionDropdown,
} from '@shared/types';

const ACTION_ASSET_FORM_FIELDS_CONFIG: IFormInputFieldsConfig<IActionAssetUIFormDto> =
  {
    allocatedToEmployeeName: {
      fieldType: EDataType.SELECT,
      id: 'allocatedToEmployeeName',
      fieldName: 'allocatedToEmployeeName',
      label: 'Select Assignee',
      selectConfig: {
        dynamicDropdown: {
          moduleName: MODULE_NAMES.EMPLOYEE,
          dropdownName: CONFIGURATION_KEYS.EMPLOYEE.EMPLOYEE_LIST,
          includeLoggedInUser: false,
          employeeStatusFilter: ['ACTIVE'],
        },
      },
      conditionalValidators: [
        {
          shouldApply: (context): boolean => {
            const { actionType } = context;
            return actionType === EButtonActionType.HANDOVER_INITIATE;
          },
          validators: [Validators.required],
        },
      ],
    },
    assetImages: {
      fieldType: EDataType.ATTACHMENTS,
      id: 'assetImages',
      fieldName: 'assetImages',
      label: 'Asset documents & images',
      fileConfig: {
        fileLimit: 10,
        acceptFileTypes: [
          ...APP_CONFIG.MEDIA_CONFIG.IMAGE,
          ...APP_CONFIG.MEDIA_CONFIG.PDF,
        ],
      },
      conditionalValidators: [
        {
          shouldApply: (context): boolean => {
            const { actionType } = context;
            return (
              actionType === EButtonActionType.HANDOVER_INITIATE ||
              actionType === EButtonActionType.RETURN_TO_OFFICE ||
              actionType === EButtonActionType.HANDOVER_REJECTED
            );
          },
          validators: [Validators.required],
        },
      ],
    },
    remark: {
      fieldType: EDataType.TEXT_AREA,
      id: 'remark',
      fieldName: 'remark',
      label: 'Remark',
      conditionalValidators: [
        {
          shouldApply: (context): boolean => {
            const { actionType } = context;
            return (
              actionType !== EButtonActionType.HANDOVER_INITIATE &&
              actionType !== EButtonActionType.HANDOVER_ACCEPTED
            );
          },
          validators: [Validators.required],
        },
      ],
    },
  };

export const ACTION_ASSET_FORM_CONFIG: IFormConfig<IActionAssetUIFormDto> = {
  fields: ACTION_ASSET_FORM_FIELDS_CONFIG,
};

/**
 * The action form for "Respond to Request": a Response dropdown (accept / reject / cancel, the ones
 * this user cannot take disabled with the reason) above the usual fields.
 */
export function buildRespondAssetFormConfig(
  responseOptions: IOptionDropdown[]
): IFormConfig<IActionAssetDialogFormDto> {
  return {
    fields: {
      responseAction: {
        fieldType: EDataType.SELECT,
        id: 'responseAction',
        fieldName: 'responseAction',
        label: 'Response',
        selectConfig: { optionsDropdown: responseOptions },
        validators: [Validators.required],
      },
      ...ACTION_ASSET_FORM_FIELDS_CONFIG,
    },
  };
}
