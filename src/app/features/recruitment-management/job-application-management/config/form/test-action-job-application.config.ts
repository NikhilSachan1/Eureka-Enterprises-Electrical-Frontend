import { Validators } from '@angular/forms';
import { EDataType, IFormConfig, IFormInputFieldsConfig } from '@shared/types';
import {
  JOB_APPLICATION_NOTE_MAX_LENGTH,
  JOB_APPLICATION_TEST_MESSAGES,
} from '../../constants';
import { IJobApplicationTestActionFormDto } from '../../types/job-application-test.dto';

const TEST_ACTION_FIELDS: IFormInputFieldsConfig<IJobApplicationTestActionFormDto> =
  {
    note: {
      fieldType: EDataType.TEXT_AREA,
      id: 'jobApplicationTestNote',
      fieldName: 'note',
      label: 'Note',
      hint: JOB_APPLICATION_TEST_MESSAGES.NOTE_HINT,
      validators: [Validators.maxLength(JOB_APPLICATION_NOTE_MAX_LENGTH)],
    },
  };

/** Change result: the reason is required. */
export const TEST_RESULT_CHANGE_JOB_APPLICATION_FORM_CONFIG: IFormConfig<IJobApplicationTestActionFormDto> =
  {
    fields: {
      note: {
        fieldType: EDataType.TEXT_AREA,
        id: 'jobApplicationTestChangeReason',
        fieldName: 'note',
        label: 'Reason',
        hint: JOB_APPLICATION_TEST_MESSAGES.REASON_HINT,
        validators: [
          Validators.required,
          Validators.maxLength(JOB_APPLICATION_NOTE_MAX_LENGTH),
        ],
      },
    },
  };

export const TEST_ACTION_JOB_APPLICATION_FORM_CONFIG: IFormConfig<IJobApplicationTestActionFormDto> =
  { fields: TEST_ACTION_FIELDS };
