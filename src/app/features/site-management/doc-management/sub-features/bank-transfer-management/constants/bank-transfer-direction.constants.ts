import { IOptionDropdown } from '@shared/types';
import { EBankTransferDirection } from '../types/bank-transfer.enum';

/** Shown as a coloured tag: Debit (red, money out) / Credit (green, money in). */
export const BANK_TRANSFER_DIRECTION_LABEL: Record<
  EBankTransferDirection,
  string
> = {
  [EBankTransferDirection.PAID]: 'Debit',
  [EBankTransferDirection.RECEIVED]: 'Credit',
};

export const BANK_TRANSFER_DIRECTION_OPTIONS: IOptionDropdown[] = [
  { label: 'Debit (paid to vendor)', value: EBankTransferDirection.PAID },
  {
    label: 'Credit (received from vendor)',
    value: EBankTransferDirection.RECEIVED,
  },
];

export const BANK_TRANSFER_REFUND_DISABLE_REASON = {
  edit: 'An advance refund cannot be edited. Unlock and delete it, then record it again from Advance Payment → Close Balance.',
  editReceipt:
    'A contractor advance receipt cannot be edited here. Unlock and delete it, then record it again from Advance Received → Record Receipt.',
} as const;
