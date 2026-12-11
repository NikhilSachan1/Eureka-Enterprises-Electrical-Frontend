import { IDialogActionConfig } from '@shared/types';
import {
  CANCEL_CONFIRMATION_DIALOG_CONFIG,
  CONFIRMATION_DIALOG_CONFIG,
} from '@shared/config';
import { ICONS } from '@shared/constants';
import { OfferActionJobApplicationComponent } from '../../components/offer-action-job-application/offer-action-job-application.component';
import { EJobApplicationOfferAction } from '../../types/job-application.enum';

/** Keep (reply to a counter-offer) and withdraw; send and revise open the offer page instead. */
export const JOB_APPLICATION_OFFER_ACTION_CONFIG_MAP: Partial<
  Record<EJobApplicationOfferAction, IDialogActionConfig>
> = {
  [EJobApplicationOfferAction.KEEP]: {
    dialogConfig: {
      ...CONFIRMATION_DIALOG_CONFIG,
      header: 'Keep the offer as it is?',
      message:
        'The terms stay the same. The candidate sees your reply and can accept, decline or ask again.',
      acceptButtonProps: {
        ...CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Send Reply',
        icon: ICONS.ACTIONS.SEND,
      },
    },
    dynamicComponent: OfferActionJobApplicationComponent,
  },
  [EJobApplicationOfferAction.WITHDRAW]: {
    dialogConfig: {
      ...CANCEL_CONFIRMATION_DIALOG_CONFIG,
      header: 'Withdraw this offer?',
      message:
        'The candidate can no longer accept it and sees your reason. The application goes back to Interview.',
      acceptButtonProps: {
        ...CANCEL_CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Withdraw Offer',
      },
    },
    dynamicComponent: OfferActionJobApplicationComponent,
  },
};
