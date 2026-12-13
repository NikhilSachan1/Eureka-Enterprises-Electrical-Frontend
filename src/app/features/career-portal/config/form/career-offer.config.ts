import { Validators } from '@angular/forms';
import { APP_CONFIG } from '@core/config';
import { EDataType, EInputNumberMode, IFormConfig } from '@shared/types';
import { CAREER_OFFER_LIMITS } from '../../constants/career-offer.constants';
import {
  ICareerOfferCounterForm,
  ICareerOfferDeclineForm,
} from '@features/recruitment-shared/types/career-offer.interface';

/**
 * Ask HR for changes: a different salary, joining date or notice period, each optional, and
 * anything else in the message.
 */
export const CAREER_OFFER_COUNTER_FORM_CONFIG: IFormConfig<ICareerOfferCounterForm> =
  {
    fields: {
      expectedGross: {
        fieldType: EDataType.NUMBER,
        id: 'career-offer-expected',
        fieldName: 'expectedGross',
        label: 'Monthly gross salary you expect (optional)',
        hint: 'Before PF and other deductions, per month.',
        numberConfig: {
          mode: EInputNumberMode.Currency,
          currency: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
          minimumBoundaryValue: 1,
          maximumBoundaryValue: CAREER_OFFER_LIMITS.MAX_MONTHLY,
          maximumFractionDigits: 0,
        },
        validators: [Validators.min(1)],
      },
      noticePeriodDays: {
        fieldType: EDataType.NUMBER,
        id: 'career-offer-notice',
        fieldName: 'noticePeriodDays',
        label: 'Notice period you want, in days (optional)',
        hint: 'After confirmation. Leave empty to keep the offered notice period.',
        numberConfig: {
          minimumBoundaryValue: 0,
          maximumBoundaryValue: CAREER_OFFER_LIMITS.MAX_NOTICE_DAYS,
          maximumFractionDigits: 0,
        },
        validators: [
          Validators.min(0),
          Validators.max(CAREER_OFFER_LIMITS.MAX_NOTICE_DAYS),
        ],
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
        label: 'What would you like to change, and why?',
        hint: 'Anything else too: location, probation, benefits, documents…',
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
