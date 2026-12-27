import { APP_CONFIG } from '@core/config';
import { formatDocParty } from '@features/site-management/doc-management/shared/utils/doc-party-name.util';
import {
  formatTaxRateLabel,
  getTdsDepositLabel,
  getTdsVerifyPortalName,
  getVerificationLabel,
} from '@features/site-management/doc-management/shared/utils/tax-register-status.util';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import {
  EDataType,
  IDataViewDetails,
  IDataViewDetailsWithEntity,
} from '@shared/types';
import { ITdsEntryGetBaseResponseDto } from '../types/tds.dto';
import { resolveTdsInvoiceReference } from './tds-invoice-reference.util';

/** The entry shown at the top of a TDS register dialog: party, invoice, amounts and status. */
export function buildTdsEntryRecordDetail(
  row: ITdsEntryGetBaseResponseDto
): IDataViewDetailsWithEntity {
  const partyName =
    row.partyType === EDocContext.SALES
      ? (formatDocParty(row.contractor) ?? '—')
      : (formatDocParty(row.vendor) ?? '—');

  const invoiceRef = resolveTdsInvoiceReference(row);

  const entryData: IDataViewDetails['entryData'] = [
    {
      label: 'Invoice date',
      value: invoiceRef.invoiceDate ?? '',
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
      label: 'TDS amount',
      value: row.tdsAmount,
      type: EDataType.CURRENCY,
      format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
    },
    {
      label: 'TDS %',
      value: formatTaxRateLabel(
        invoiceRef.tdsPercentage,
        row.tdsAmount,
        row.taxableAmount
      ),
      type: EDataType.TEXT,
    },
    {
      label: 'Deposit',
      value: getTdsDepositLabel(row),
      type: EDataType.STATUS,
    },
    {
      label: `Verified in ${getTdsVerifyPortalName(row.partyType)}`,
      value: getVerificationLabel(row.isVerified),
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
      subtitle: invoiceRef.invoiceNumber ?? '—',
    },
  };
}
