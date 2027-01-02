import { IDialogActionConfig } from '@shared/types';
import { RecordAdvanceReceiptComponent } from '../../components/record-advance-receipt/record-advance-receipt.component';

/** Opened from a contractor advance's "Record Receipt" row action. */
export const RECORD_ADVANCE_RECEIPT_DIALOG_CONFIG: IDialogActionConfig = {
  dialogConfig: {
    header: 'Record Advance Receipt',
    message:
      'Record money the contractor paid against this advance. Saved as a bank transfer received (+), final on save. It counts as money in only once it is adjusted in an invoice or retained.',
  },
  dynamicComponent: RecordAdvanceReceiptComponent,
};
