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

/**
 * An advance refund: money the other way for the side — vendor side money in (the vendor paid an
 * advance back), contractor side money out (we gave a contractor's advance back).
 */
export function isAdvanceRefundTransfer(
  row: IBankTransferDirectionSource
): boolean {
  const direction = bankTransferDirectionOf(row);
  return row.partyType === EDocContext.PURCHASE
    ? direction === EBankTransferDirection.RECEIVED
    : direction === EBankTransferDirection.PAID;
}

/** Contractor side, money in against an advance (Record Receipt), no invoice behind it. */
export function isContractorAdvanceReceiptTransfer(
  row: IBankTransferDirectionSource
): boolean {
  return (
    row.partyType === EDocContext.SALES &&
    bankTransferDirectionOf(row) === EBankTransferDirection.RECEIVED &&
    Boolean(row.advancePaymentId)
  );
}

/** Money in for us: a client receipt, or a vendor refund. */
export function isMoneyInTransfer(row: IBankTransferDirectionSource): boolean {
  return bankTransferDirectionOf(row) === EBankTransferDirection.RECEIVED;
}

export function bankTransferDirectionLabel(
  row: IBankTransferDirectionSource
): string {
  return BANK_TRANSFER_DIRECTION_LABEL[bankTransferDirectionOf(row)];
}
