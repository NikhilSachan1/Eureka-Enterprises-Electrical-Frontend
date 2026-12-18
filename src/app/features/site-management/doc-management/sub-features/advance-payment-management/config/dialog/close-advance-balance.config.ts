import { IDialogActionConfig } from '@shared/types';
import { CloseAdvanceBalanceComponent } from '../../components/close-advance-balance/close-advance-balance.component';

/** Opened from an advance's "Close Balance" row action. */
export const CLOSE_ADVANCE_BALANCE_DIALOG_CONFIG: IDialogActionConfig = {
  dialogConfig: {
    header: 'Close Advance Balance',
    message:
      'Close the part of this advance that no invoice will use. Refund: the vendor paid it back — saved as a bank transfer received (+), final on save. Loss: it will not come back — needs approval in the Loss tab.',
  },
  dynamicComponent: CloseAdvanceBalanceComponent,
};
