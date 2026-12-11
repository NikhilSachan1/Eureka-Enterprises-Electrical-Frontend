import { Validators } from '@angular/forms';
import { APP_CONFIG } from '@core/config';
import { COMMON_FORM_ACTIONS } from '@shared/config';
import { ICONS } from '@shared/constants';
import {
  EDataType,
  EInputNumberMode,
  IFormConfig,
  IInputFieldsConfig,
} from '@shared/types';
import {
  JOB_APPLICATION_OFFER_LIMITS,
  JOB_APPLICATION_OFFER_PAGE_TEXT,
} from '../../constants/job-application-offer.constants';
import { addDays, startOfToday } from '../../utils/job-application-offer.util';
import { ISendOfferForm } from '../../types/job-application-offer.interface';

const LIMITS = JOB_APPLICATION_OFFER_LIMITS;
const TEXT = JOB_APPLICATION_OFFER_PAGE_TEXT;

/** Monthly amounts the salary editor writes; nobody types into them. */
const amountField = (): Partial<IInputFieldsConfig> => ({
  fieldType: EDataType.NUMBER,
  numberConfig: {
    mode: EInputNumberMode.Currency,
    currency: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
  },
  validators: [Validators.required],
});

const daysField = (max: number): Partial<IInputFieldsConfig> => ({
  fieldType: EDataType.NUMBER,
  numberConfig: {
    minimumBoundaryValue: 0,
    maximumBoundaryValue: max,
    maximumFractionDigits: 0,
  },
});

/** Send or revise an offer: role and dates, the monthly salary, probation and notice, other terms. */
export const buildSendOfferJobApplicationFormConfig = (
  isRevise: boolean
): IFormConfig<ISendOfferForm> => {
  const today = startOfToday();
  return {
    fields: {
      designation: {
        fieldType: EDataType.TEXT,
        id: 'offerDesignation',
        fieldName: 'designation',
        label: 'Designation',
        hint: TEXT.HINT.DESIGNATION,
        validators: [
          Validators.required,
          Validators.maxLength(LIMITS.DESIGNATION_MAX_LENGTH),
        ],
      },
      workLocation: {
        fieldType: EDataType.TEXT,
        id: 'offerWorkLocation',
        fieldName: 'workLocation',
        label: 'Work Location',
        validators: [Validators.maxLength(LIMITS.LOCATION_MAX_LENGTH)],
      },
      joiningDate: {
        fieldType: EDataType.DATE,
        id: 'offerJoiningDate',
        fieldName: 'joiningDate',
        label: 'Joining Date',
        dateConfig: { minDate: today },
        validators: [Validators.required],
      },
      validUntil: {
        fieldType: EDataType.DATE,
        id: 'offerValidUntil',
        fieldName: 'validUntil',
        label: 'Reply By',
        hint: TEXT.HINT.VALID_UNTIL(LIMITS.MAX_VALID_DAYS),
        dateConfig: {
          minDate: today,
          maxDate: addDays(today, LIMITS.MAX_VALID_DAYS),
        },
        validators: [Validators.required],
      },
      grossSalary: {
        id: 'offerGrossSalary',
        fieldName: 'grossSalary',
        label: 'Gross Salary (per month)',
        fieldType: EDataType.NUMBER,
        numberConfig: {
          mode: EInputNumberMode.Currency,
          currency: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
          minimumBoundaryValue: 1,
          maximumBoundaryValue: LIMITS.MAX_MONTHLY_AMOUNT,
        },
        validators: [Validators.required, Validators.min(1)],
      },
      basicSalary: {
        id: 'offerBasicSalary',
        fieldName: 'basicSalary',
        label: 'Basic Salary',
        ...amountField(),
      },
      hra: {
        id: 'offerHra',
        fieldName: 'hra',
        label: 'HRA',
        ...amountField(),
      },
      specialAllowance: {
        id: 'offerSpecialAllowance',
        fieldName: 'specialAllowance',
        label: 'Special Allowance',
        ...amountField(),
      },
      pfApplicable: {
        id: 'offerPfApplicable',
        fieldName: 'pfApplicable',
        label: 'Provident Fund',
        fieldType: EDataType.CHECKBOX,
        defaultValue: true,
        checkboxConfig: {
          options: [
            {
              label: 'Deduct PF (as per payroll rules)',
              value: 'pfApplicable',
            },
          ],
          binary: true,
        },
      },
      isProbation: {
        id: 'offerIsProbation',
        fieldName: 'isProbation',
        label: 'Probation',
        fieldType: EDataType.CHECKBOX,
        defaultValue: true,
        checkboxConfig: {
          options: [{ label: 'Starts on probation', value: 'isProbation' }],
          binary: true,
        },
      },
      probationMonths: {
        id: 'offerProbationMonths',
        fieldName: 'probationMonths',
        label: 'Probation (months)',
        fieldType: EDataType.NUMBER,
        numberConfig: {
          minimumBoundaryValue: 1,
          maximumBoundaryValue: LIMITS.MAX_PROBATION_MONTHS,
          maximumFractionDigits: 0,
        },
      },
      probationNoticeDays: {
        id: 'offerProbationNoticeDays',
        fieldName: 'probationNoticeDays',
        label: 'Notice During Probation (days)',
        hint: TEXT.HINT.PROBATION_NOTICE,
        ...daysField(LIMITS.MAX_NOTICE_DAYS),
      },
      noticePeriodDays: {
        id: 'offerNoticePeriodDays',
        fieldName: 'noticePeriodDays',
        label: 'Notice Period (days)',
        hint: TEXT.HINT.NOTICE,
        ...daysField(LIMITS.MAX_NOTICE_DAYS),
        validators: [Validators.required],
      },
      terms: {
        fieldType: EDataType.TEXT_AREA,
        id: 'offerTerms',
        fieldName: 'terms',
        label: 'Other Terms',
        hint: TEXT.HINT.TERMS,
        validators: [Validators.maxLength(LIMITS.NOTE_MAX_LENGTH)],
      },
      note: {
        fieldType: EDataType.TEXT_AREA,
        id: 'offerNote',
        fieldName: 'note',
        label: 'Note for the Candidate',
        hint: isRevise ? TEXT.HINT.NOTE_REVISE : TEXT.HINT.NOTE_SEND,
        validators: [Validators.maxLength(LIMITS.NOTE_MAX_LENGTH)],
      },
    },
    buttons: {
      reset: { ...COMMON_FORM_ACTIONS.RESET },
      submit: {
        ...COMMON_FORM_ACTIONS.SUBMIT,
        label: isRevise ? TEXT.SUBMIT_REVISE : TEXT.SUBMIT_SEND,
        tooltip: isRevise ? TEXT.SUBMIT_REVISE : TEXT.SUBMIT_SEND,
        icon: ICONS.ACTIONS.SEND,
      },
    },
  };
};
