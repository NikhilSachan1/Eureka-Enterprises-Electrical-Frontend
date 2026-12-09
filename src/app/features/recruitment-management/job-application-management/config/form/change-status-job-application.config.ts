import { Validators } from '@angular/forms';
import { EDataType, IFormConfig, IFormInputFieldsConfig } from '@shared/types';
import { JOB_APPLICATION_NOTE_MAX_LENGTH } from '../../constants';
import { IJobApplicationChangeStatusFormDto } from '../../types/job-application.dto';

const buildFields = (
  isNoteRequired: boolean,
  hint: string
): IFormInputFieldsConfig<IJobApplicationChangeStatusFormDto> => ({
  note: {
    fieldType: EDataType.TEXT_AREA,
    id: 'jobApplicationNote',
    fieldName: 'note',
    label: isNoteRequired ? 'Reason' : 'Note',
    hint,
    validators: [
      ...(isNoteRequired ? [Validators.required] : []),
      Validators.maxLength(JOB_APPLICATION_NOTE_MAX_LENGTH),
    ],
  },
});

export const buildChangeStatusJobApplicationFormConfig = (
  isNoteRequired: boolean,
  hint: string
): IFormConfig<IJobApplicationChangeStatusFormDto> => ({
  fields: buildFields(isNoteRequired, hint),
});
