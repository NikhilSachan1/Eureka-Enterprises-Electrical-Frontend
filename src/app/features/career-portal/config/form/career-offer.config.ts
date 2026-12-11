import { Validators } from '@angular/forms';
import { APP_CONFIG } from '@core/config';
import { EDataType, EInputNumberMode, IFormConfig } from '@shared/types';
import { CAREER_OFFER_LIMITS } from '../../constants/career-offer.constants';
import {
  ICareerOfferCounterForm,
  ICareerOfferDeclineForm,
} from '../../types/career-offer.interface';

/** Ask HR for a different monthly salary and, if needed, another joining date. */
export const CAREER_OFFER_COUNTER_FORM_CONFIG: IFormConfig<ICareerOfferCounterForm> =
  {
    fields: {
      expectedGross: {
        fieldType: EDataType.NUMBER,
        id: 'career-offer-expected',
        fieldName: 'expectedGross',
        label: 'Monthly gross salary you expect',
        hint: 'Before PF and other deductions, per month.',
        numberConfig: {
          mode: EInputNumberMode.Currency,
          currency: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
          minimumBoundaryValue: 1,
          maximumBoundaryValue: CAREER_OFFER_LIMITS.MAX_MONTHLY,
          maximumFractionDigits: 0,
        },
        validators: [Validators.required, Validators.min(1)],
      },
      joiningDate: {
        fieldType: EDataType.DATE,
        id: 'career-offer-joining',
        fieldName: 'joiningDate',
        label: 'Preferred joining date (optional)',
        dateConfig: { minDate: new Date() },
      },
      message: {
        fieldType: EDataType.TEXT_AREA,
        id: 'career-offer-message',
        fieldName: 'message',
        label: 'Message for HR',
        hint: 'Say what you would like changed and why.',
        validators: [
          Validators.required,
          Validators.maxLength(CAREER_OFFER_LIMITS.NOTE_MAX),
        ],
      },
    },
  };

export const CAREER_OFFER_DECLINE_FORM_CONFIG: IFormConfig<ICareerOfferDeclineForm> =
  {
    fields: {
      reason: {
        fieldType: EDataType.TEXT_AREA,
        id: 'career-offer-decline-reason',
        fieldName: 'reason',
        label: 'Reason',
        hint: 'HR sees this. Declining closes the application.',
        validators: [
          Validators.required,
          Validators.maxLength(CAREER_OFFER_LIMITS.NOTE_MAX),
        ],
      },
    },
  };
