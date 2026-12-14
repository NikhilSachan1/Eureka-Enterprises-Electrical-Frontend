import { Validators } from '@angular/forms';
import { APP_CONFIG } from '@core/config';
import { IOffsiteAssetUIFormDto } from '@features/asset-management/types/asset.dto';
import { IOffsiteAssetActionConfig } from '@features/asset-management/types/asset.interface';
import {
  CONFIGURATION_KEYS,
  MODULE_NAMES,
  TEXT_INPUT_ACCEPT_STRIP,
} from '@shared/constants';
import {
  EButtonActionType,
  EDataType,
  ETableActionTypeValue,
  ETextCase,
  IFormInputFieldsConfig,
} from '@shared/types';

/** Every field the four forms use. Each action below picks its own, in the order shown. */
const OFFSITE_ASSET_FIELDS: Required<
  IFormInputFieldsConfig<IOffsiteAssetUIFormDto>
> = {
  repairCompany: {
    fieldType: EDataType.TEXT,
    id: 'repairCompany',
    fieldName: 'repairCompany',
    label: 'Repair Company',
    textConfig: { textCase: ETextCase.TITLECASE },
    validators: [Validators.required, Validators.maxLength(200)],
  },
  state: {
    fieldType: EDataType.SELECT,
    id: 'state',
    fieldName: 'state',
    label: 'State',
    selectConfig: {
      dynamicDropdown: {
        moduleName: MODULE_NAMES.COMMON,
        dropdownName: CONFIGURATION_KEYS.COMMON.STATES,
      },
    },
    validators: [Validators.required],
  },
  city: {
    fieldType: EDataType.AUTOCOMPLETE,
    id: 'city',
    fieldName: 'city',
    label: 'City',
    autocompleteConfig: {
      dynamicDropdown: {
        moduleName: MODULE_NAMES.COMMON,
        dropdownName: CONFIGURATION_KEYS.COMMON.CITIES,
      },
      optionLabel: 'label',
      optionValue: 'label',
      filterBy: 'label',
      showClearButton: true,
    },
    validators: [Validators.required],
  },
  issueDescription: {
    fieldType: EDataType.TEXT_AREA,
    id: 'issueDescription',
    fieldName: 'issueDescription',
    label: 'Issue Description',
    validators: [Validators.required, Validators.maxLength(1000)],
  },
  recipientName: {
    fieldType: EDataType.TEXT,
    id: 'recipientName',
    fieldName: 'recipientName',
    label: 'Recipient Name',
    textConfig: { textCase: ETextCase.TITLECASE },
    validators: [Validators.required, Validators.maxLength(150)],
  },
  recipientContact: {
    fieldType: EDataType.TEXT,
    id: 'recipientContact',
    fieldName: 'recipientContact',
    label: 'Recipient Contact Number',
    textConfig: {
      minimumInputLength: 10,
      maximumInputLength: 10,
      regex: TEXT_INPUT_ACCEPT_STRIP.DIGITS,
    },
    validators: [
      Validators.required,
      Validators.minLength(10),
      Validators.maxLength(10),
    ],
  },
  companyName: {
    fieldType: EDataType.TEXT,
    id: 'companyName',
    fieldName: 'companyName',
    label: 'Company Name',
    textConfig: { textCase: ETextCase.TITLECASE },
    validators: [Validators.required, Validators.maxLength(200)],
  },
  remark: {
    fieldType: EDataType.TEXT_AREA,
    id: 'remark',
    fieldName: 'remark',
    label: 'Remark',
    validators: [Validators.maxLength(1000)],
  },
  assetImages: {
    fieldType: EDataType.ATTACHMENTS,
    id: 'assetImages',
    fieldName: 'assetImages',
    label: 'Attachment',
    fileConfig: {
      fileLimit: 2,
      acceptFileTypes: [
        ...APP_CONFIG.MEDIA_CONFIG.IMAGE,
        ...APP_CONFIG.MEDIA_CONFIG.PDF,
      ],
    },
  },
};

/** Picks the named fields, in that order, so a form shows exactly those. */
function pickFields(
  ...keys: (keyof IOffsiteAssetUIFormDto)[]
): IFormInputFieldsConfig<IOffsiteAssetUIFormDto> {
  return Object.fromEntries(
    keys.map(key => [key, OFFSITE_ASSET_FIELDS[key]])
  ) as IFormInputFieldsConfig<IOffsiteAssetUIFormDto>;
}

/**
 * Repair and external handover, out and back. Each one is a "Change Status" choice; this says what
 * it sends and which fields its form has.
 */
export const OFFSITE_ASSET_ACTIONS: Partial<
  Record<EButtonActionType, IOffsiteAssetActionConfig>
> = {
  [EButtonActionType.SEND_FOR_REPAIR]: {
    eventType: ETableActionTypeValue.SENT_FOR_REPAIR,
    formConfig: {
      fields: pickFields(
        'repairCompany',
        'state',
        'city',
        'issueDescription',
        'assetImages'
      ),
    },
    loader: {
      title: 'Sending asset for repair',
      message:
        "We're recording the repair details. This will just take a moment.",
    },
  },
  [EButtonActionType.BACK_FROM_REPAIR]: {
    eventType: ETableActionTypeValue.REPAIR_RETURNED,
    formConfig: { fields: pickFields('remark', 'assetImages') },
    loader: {
      title: 'Marking asset back from repair',
      message: "We're updating the asset. This will just take a moment.",
    },
  },
  [EButtonActionType.EXTERNAL_HANDOVER]: {
    eventType: ETableActionTypeValue.EXTERNAL_HANDOVER,
    formConfig: {
      fields: pickFields(
        'recipientName',
        'recipientContact',
        'companyName',
        'remark',
        'assetImages'
      ),
    },
    loader: {
      title: 'Handing over asset',
      message:
        "We're recording who has the asset. This will just take a moment.",
    },
  },
  [EButtonActionType.EXTERNAL_RETURN]: {
    eventType: ETableActionTypeValue.EXTERNAL_RETURNED,
    formConfig: { fields: pickFields('remark', 'assetImages') },
    loader: {
      title: 'Marking asset as received back',
      message: "We're updating the asset. This will just take a moment.",
    },
  },
};
