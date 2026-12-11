import { IDialogActionConfig } from '@shared/types';
import {
  CANCEL_CONFIRMATION_DIALOG_CONFIG,
  CONFIRMATION_DIALOG_CONFIG,
} from '@shared/config';
import { ICONS } from '@shared/constants';
import { OfferActionJobApplicationComponent } from '../../components/offer-action-job-application/offer-action-job-application.component';
import { AmendOfferJobApplicationComponent } from '../../components/amend-offer-job-application/amend-offer-job-application.component';
import { EJobApplicationOfferAction } from '../../types/job-application.enum';

/** Keep (reply to a counter-offer), change an accepted offer's terms, and withdraw; send and revise open the offer page instead. */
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
  [EJobApplicationOfferAction.AMEND]: {
    dialogConfig: {
      ...CONFIRMATION_DIALOG_CONFIG,
      header: 'Change the accepted offer?',
      message:
        'The candidate sees the new terms and your reason on their careers page; they do not need to accept again.',
      acceptButtonProps: {
        ...CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Save Changes',
        icon: ICONS.ACTIONS.CHECK,
      },
    },
    dynamicComponent: AmendOfferJobApplicationComponent,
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
