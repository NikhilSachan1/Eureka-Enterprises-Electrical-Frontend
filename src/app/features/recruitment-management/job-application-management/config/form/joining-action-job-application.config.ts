import { Validators } from '@angular/forms';
import { EDataType, IFormConfig } from '@shared/types';
import {
  JOB_APPLICATION_JOINING_LIMITS,
  JOB_APPLICATION_JOINING_MESSAGES,
} from '../../constants/job-application-joining.constants';
import { EJobApplicationJoiningAction } from '../../types/job-application.enum';
import { IJoiningActionForm } from '../../types/job-application-joining.interface';

const { HINT } = JOB_APPLICATION_JOINING_MESSAGES;

/** Send the letter or mark the joining: an optional note. The employee type follows the offer. */
export const buildJoiningActionJobApplicationFormConfig = (
  action: EJobApplicationJoiningAction
): IFormConfig<IJoiningActionForm> => {
  const isJoined = action === EJobApplicationJoiningAction.MARK_JOINED;
  return {
    fields: {
      note: {
        fieldType: EDataType.TEXT_AREA,
        id: 'joiningNote',
        fieldName: 'note',
        label: isJoined ? 'Joining Note' : 'Message to the Candidate',
        hint: isJoined ? HINT.JOINED_NOTE : HINT.SEND_NOTE,
        validators: [
          Validators.maxLength(JOB_APPLICATION_JOINING_LIMITS.NOTE_MAX_LENGTH),
        ],
      },
    },
  } as IFormConfig<IJoiningActionForm>;
};
