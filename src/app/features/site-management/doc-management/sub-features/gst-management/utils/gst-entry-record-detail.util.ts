import { APP_CONFIG } from '@core/config';
import { formatDocParty } from '@features/site-management/doc-management/shared/utils/doc-party-name.util';
import {
  formatTaxRateLabel,
  getGstSettlementLabel,
  getGstVerifyPortalName,
  getVerificationLabel,
} from '@features/site-management/doc-management/shared/utils/tax-register-status.util';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import {
  EDataType,
  IDataViewDetails,
  IDataViewDetailsWithEntity,
} from '@shared/types';
import { IGstEntryGetBaseResponseDto } from '../types/gst.dto';

/** The entry shown at the top of a GST register dialog: party, invoice, amounts and status. */
export function buildGstEntryRecordDetail(
  row: IGstEntryGetBaseResponseDto
): IDataViewDetailsWithEntity {
  const partyName =
    row.partyType === EDocContext.SALES
      ? (formatDocParty(row.contractor) ?? '—')
      : (formatDocParty(row.vendor) ?? '—');

  const entryData: IDataViewDetails['entryData'] = [
    {
      label: 'Invoice date',
      value: row.invoice.invoiceDate,
      type: EDataType.DATE,
      format: APP_CONFIG.DATE_FORMATS.DEFAULT,
    },
    {
      label: 'Taxable amount',
      value: row.taxableAmount,
      type: EDataType.CURRENCY,
      format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
    },
    {
      label: 'GST amount',
      value: row.gstAmount,
      type: EDataType.CURRENCY,
      format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
    },
    {
      label: 'GST %',
      value: formatTaxRateLabel(
        row.invoice.gstPercentage,
        row.gstAmount,
        row.taxableAmount
      ),
      type: EDataType.TEXT,
    },
    {
      label: `Verified in ${getGstVerifyPortalName(row.partyType)}`,
      value: getVerificationLabel(row.isVerified),
      type: EDataType.STATUS,
    },
    {
      label: 'Held GST',
      value: getGstSettlementLabel(row),
      type: EDataType.STATUS,
    },
  ];

  return {
    details: [
      {
        status: {
          entryType: row.partyType,
          approvalStatus: row.isVerified ? 'approved' : 'pending',
        },
        entryData,
      },
    ],
    entity: {
      name: partyName.trim(),
      subtitle: row.invoice.invoiceNumber,
    },
  };
}
