import { EButtonActionType, IDialogActionConfig } from '@shared/types';
import {
  APPROVE_CONFIRMATION_DIALOG_CONFIG,
  CONFIRMATION_DIALOG_CONFIG,
  REJECT_CONFIRMATION_DIALOG_CONFIG,
} from '@shared/config';
import { ICONS } from '@shared/constants';
import { CareerOfferResponseComponent } from '../../components/career-offer-response/career-offer-response.component';
import { ECareerOfferResponse } from '@features/recruitment-shared/types/candidate-offer.enum';

/** Dialog colour and icon per answer (the shared dialog reads them from the button type). */
export const CAREER_OFFER_RESPONSE_DIALOG_TYPE: Record<
  ECareerOfferResponse,
  EButtonActionType
> = {
  [ECareerOfferResponse.ACCEPT]: EButtonActionType.APPROVE,
  [ECareerOfferResponse.COUNTER]: EButtonActionType.EDIT,
  [ECareerOfferResponse.DECLINE]: EButtonActionType.REJECT,
  [ECareerOfferResponse.ACCEPT_JOINING]: EButtonActionType.APPROVE,
};

/** Accept, ask for changes, decline and accept-appointment-letter popups on My applications. */
export const CAREER_OFFER_RESPONSE_DIALOG_CONFIG: Record<
  ECareerOfferResponse,
  IDialogActionConfig
> = {
  [ECareerOfferResponse.ACCEPT]: {
    dialogConfig: {
      ...APPROVE_CONFIRMATION_DIALOG_CONFIG,
      header: 'Accept this offer?',
      message: 'HR will send your appointment letter on your joining day.',
      acceptButtonProps: {
        ...APPROVE_CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Yes, Accept',
      },
    },
    dynamicComponent: CareerOfferResponseComponent,
  },
  [ECareerOfferResponse.ACCEPT_JOINING]: {
    dialogConfig: {
      ...APPROVE_CONFIRMATION_DIALOG_CONFIG,
      header: 'Accept the appointment letter?',
      message: 'HR sees that you accepted it, with the date and time.',
      acceptButtonProps: {
        ...APPROVE_CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Yes, Accept',
      },
    },
    dynamicComponent: CareerOfferResponseComponent,
  },
  [ECareerOfferResponse.COUNTER]: {
    dialogConfig: {
      ...CONFIRMATION_DIALOG_CONFIG,
      header: 'Ask HR for changes',
      message:
        'Fill in only what you want changed. HR sees your request and can send a revised offer letter.',
      acceptButtonProps: {
        ...CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Send Request',
        icon: ICONS.ACTIONS.SEND,
      },
    },
    dynamicComponent: CareerOfferResponseComponent,
  },
  [ECareerOfferResponse.DECLINE]: {
    dialogConfig: {
      ...REJECT_CONFIRMATION_DIALOG_CONFIG,
      header: 'Decline this offer?',
      message: 'This closes your application for this job.',
      acceptButtonProps: {
        ...REJECT_CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Decline Offer',
      },
    },
    dynamicComponent: CareerOfferResponseComponent,
  },
};
