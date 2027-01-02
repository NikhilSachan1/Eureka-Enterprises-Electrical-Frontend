import { APP_CONFIG } from '@core/config';
import { EDataType, IDataViewDetailsWithEntity } from '@shared/types';
import { IAdvancePaymentGetBaseResponseDto } from '../types/advance-payment.dto';
import {
  resolveAdvancePaymentFileKeys,
  resolveAdvancePaymentPoNumber,
  resolveAdvancePaymentVendorName,
} from './advance-payment-table-row.util';

/** The advance shown at the top of its dialogs (advance list and PO Tracker). */
export function buildAdvancePaymentRecordDetail(
  row: IAdvancePaymentGetBaseResponseDto
): IDataViewDetailsWithEntity {
  const poNumber = resolveAdvancePaymentPoNumber(row);
  return {
    details: [
      {
        status: {
          approvalStatus: row.approvalStatus,
        },
        entryData: [
          {
            label: 'Advance No.',
            value: row.advanceNumber ?? '—',
          },
          {
            label: 'PO Number',
            value: poNumber ?? '—',
          },
          {
            label: 'Advance Amount',
            value: row.amount,
            type: EDataType.CURRENCY,
            format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
          },
          {
            label: 'Attachment',
            value: resolveAdvancePaymentFileKeys(row),
            type: EDataType.ATTACHMENTS,
          },
        ],
      },
    ],
    entity: {
      name: resolveAdvancePaymentVendorName(row).trim() || 'Advance payment',
      subtitle: row.advanceNumber ?? poNumber ?? row.id,
    },
  };
}
