import { IDialogActionConfig } from '@shared/types';
import { CloseAdvanceBalanceComponent } from '../../components/close-advance-balance/close-advance-balance.component';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { ADVANCE_SIDE_TEXT } from '../../constants/advance-side.constants';

/** Opened from an advance's "Close Balance" row action; the list swaps in the contractor message. */
export const CLOSE_ADVANCE_BALANCE_DIALOG_CONFIG: IDialogActionConfig = {
  dialogConfig: {
    header: 'Close Advance Balance',
    message: ADVANCE_SIDE_TEXT[EDocContext.PURCHASE].closeIntro,
  },
  dynamicComponent: CloseAdvanceBalanceComponent,
};
