import { Validators } from '@angular/forms';
import { EDataType, IFormConfig, IFormInputFieldsConfig } from '@shared/types';
import { IRejectAdvanceLossFormDto } from '../../types/advance-loss.dto';

const REJECT_ADVANCE_LOSS_FORM_FIELDS_CONFIG: IFormInputFieldsConfig<IRejectAdvanceLossFormDto> =
  {
    remarks: {
      fieldType: EDataType.TEXT_AREA,
      id: 'remarks',
      fieldName: 'remarks',
      label: 'Reason',
      validators: [Validators.required],
    },
  };

export const REJECT_ADVANCE_LOSS_FORM_CONFIG: IFormConfig<IRejectAdvanceLossFormDto> =
  {
    fields: REJECT_ADVANCE_LOSS_FORM_FIELDS_CONFIG,
  };
