import { Validators } from '@angular/forms';
import { EDataType, IFormConfig } from '@shared/types';
import {
  JOB_APPLICATION_NOTE_MAX_LENGTH,
  JOB_APPLICATION_SKIP_MESSAGES,
} from '../../constants';
import { IJobApplicationSkipForm } from '../../types/job-application.interface';

/** Why HR skips the MCQ test or the interviews; required. */
export const SKIP_STAGE_JOB_APPLICATION_FORM_CONFIG: IFormConfig<IJobApplicationSkipForm> =
  {
    fields: {
      reason: {
        fieldType: EDataType.TEXT_AREA,
        id: 'jobApplicationSkipReason',
        fieldName: 'reason',
        label: 'Reason',
        hint: JOB_APPLICATION_SKIP_MESSAGES.HINT,
        validators: [
          Validators.required,
          Validators.maxLength(JOB_APPLICATION_NOTE_MAX_LENGTH),
        ],
      },
    },
  };
