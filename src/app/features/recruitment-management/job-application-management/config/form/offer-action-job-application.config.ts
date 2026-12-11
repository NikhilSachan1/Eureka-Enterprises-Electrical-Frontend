import { Validators } from '@angular/forms';
import { EDataType, IFormConfig } from '@shared/types';
import {
  JOB_APPLICATION_OFFER_LIMITS,
  JOB_APPLICATION_OFFER_MESSAGES,
} from '../../constants/job-application-offer.constants';
import { EJobApplicationOfferAction } from '../../types/job-application.enum';
import { IOfferReasonForm } from '../../types/job-application-offer.interface';

const { HINT } = JOB_APPLICATION_OFFER_MESSAGES;

/** Keep after a counter-offer (reply) or withdraw (reason); both required, both seen by the candidate. */
export const buildOfferActionJobApplicationFormConfig = (
  action: EJobApplicationOfferAction
): IFormConfig<IOfferReasonForm> => ({
  fields: {
    reason: {
      fieldType: EDataType.TEXT_AREA,
      id: 'jobApplicationOfferReason',
      fieldName: 'reason',
      label:
        action === EJobApplicationOfferAction.KEEP
          ? 'Reply to the Candidate'
          : 'Reason',
      hint:
        action === EJobApplicationOfferAction.KEEP ? HINT.KEEP : HINT.WITHDRAW,
      validators: [
        Validators.required,
        Validators.maxLength(JOB_APPLICATION_OFFER_LIMITS.NOTE_MAX_LENGTH),
      ],
    },
  },
});
