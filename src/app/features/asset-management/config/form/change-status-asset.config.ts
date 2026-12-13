import { Validators } from '@angular/forms';
import { IChangeStatusAssetFormDto } from '@features/asset-management/types/asset.interface';
import { EDataType, IFormConfig, IOptionDropdown } from '@shared/types';

/** "Change Status" dropdown; statuses this asset cannot take now stay listed, disabled, with the reason. */
export function buildChangeStatusAssetFormConfig(
  statusOptions: IOptionDropdown[]
): IFormConfig<IChangeStatusAssetFormDto> {
  return {
    fields: {
      status: {
        fieldType: EDataType.SELECT,
        id: 'status',
        fieldName: 'status',
        label: 'New Status',
        selectConfig: { optionsDropdown: statusOptions },
        validators: [Validators.required],
      },
    },
  };
}
