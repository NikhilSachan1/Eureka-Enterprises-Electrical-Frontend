import { Validators } from '@angular/forms';
import { IGroupActionAssetFormDto } from '@features/asset-management/types/asset.interface';
import { EDataType, IFormConfig, IOptionDropdown } from '@shared/types';

/** The dropdown of a grouped action (Hand Over, Take Back, Change Status); blocked options stay listed with the reason. */
export function buildGroupActionAssetFormConfig(
  actionOptions: IOptionDropdown[],
  label: string
): IFormConfig<IGroupActionAssetFormDto> {
  return {
    fields: {
      action: {
        fieldType: EDataType.SELECT,
        id: 'action',
        fieldName: 'action',
        label,
        selectConfig: { optionsDropdown: actionOptions },
        validators: [Validators.required],
      },
    },
  };
}
