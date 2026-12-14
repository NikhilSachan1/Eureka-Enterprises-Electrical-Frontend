import { Validators } from '@angular/forms';
import { EDataType, IFormConfig, IOptionDropdown } from '@shared/types';
import { IGroupActionVehicleFormDto } from '../../types/vehicle.interface';

/** The dropdown of a grouped action (Hand Over, Take Back); blocked options stay listed with the reason. */
export function buildGroupActionVehicleFormConfig(
  actionOptions: IOptionDropdown[],
  label: string
): IFormConfig<IGroupActionVehicleFormDto> {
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
