import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { BANK_TRANSFER_DIRECTION_LABEL } from '../constants/bank-transfer-direction.constants';
import { EBankTransferDirection } from '../types/bank-transfer.enum';
import { IBankTransferDirectionSource } from '../types/bank-transfer.interface';

/** Older rows carry no direction: the vendor side paid, the client side received. */
export function bankTransferDirectionOf(
  row: IBankTransferDirectionSource
): EBankTransferDirection {
  if (
    row.direction === EBankTransferDirection.PAID ||
    row.direction === EBankTransferDirection.RECEIVED
  ) {
    return row.direction;
  }
  return row.partyType === EDocContext.SALES
    ? EBankTransferDirection.RECEIVED
    : EBankTransferDirection.PAID;
}

/** Vendor side, money in: an advance the vendor paid back. */
export function isAdvanceRefundTransfer(
  row: IBankTransferDirectionSource
): boolean {
  return (
    row.partyType === EDocContext.PURCHASE &&
    bankTransferDirectionOf(row) === EBankTransferDirection.RECEIVED
  );
}

export function bankTransferDirectionLabel(
  row: IBankTransferDirectionSource
): string {
  return BANK_TRANSFER_DIRECTION_LABEL[bankTransferDirectionOf(row)];
}
