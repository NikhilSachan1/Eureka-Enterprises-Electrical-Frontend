import { Validators } from '@angular/forms';
import { EDataType, IFormConfig } from '@shared/types';
import {
  JOB_APPLICATION_OFFER_LIMITS,
  JOB_APPLICATION_OFFER_MESSAGES,
  JOB_APPLICATION_OFFER_STEP,
} from '../../constants/job-application-offer.constants';
import { IAmendOfferForm } from '../../types/job-application-offer.interface';
import { buildSendOfferJobApplicationFormConfig } from './send-offer-job-application.config';

/** The accepted offer's role, dates, probation and notice, the same fields as the offer page, plus why they change. */
export const buildAmendOfferJobApplicationFormConfig =
  (): IFormConfig<IAmendOfferForm> => {
    const { fields } = buildSendOfferJobApplicationFormConfig(false);
    const role = fields[JOB_APPLICATION_OFFER_STEP.ROLE];
    const probation = fields[JOB_APPLICATION_OFFER_STEP.PROBATION];
    return {
      fields: {
        designation: role.designation,
        workLocation: role.workLocation,
        joiningDate: role.joiningDate,
        isProbation: probation.isProbation,
        probationMonths: probation.probationMonths,
        probationNoticeDays: probation.probationNoticeDays,
        noticePeriodDays: probation.noticePeriodDays,
        reason: {
          fieldType: EDataType.TEXT_AREA,
          id: 'offerAmendReason',
          fieldName: 'reason',
          label: 'Reason for the Change',
          hint: JOB_APPLICATION_OFFER_MESSAGES.HINT.AMEND_REASON,
          validators: [
            Validators.required,
            Validators.maxLength(JOB_APPLICATION_OFFER_LIMITS.NOTE_MAX_LENGTH),
          ],
        },
      },
    } as IFormConfig<IAmendOfferForm>;
  };
