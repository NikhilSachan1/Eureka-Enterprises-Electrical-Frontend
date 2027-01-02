import { APP_CONFIG } from '@core/config';
import { formatDocParties } from '@features/site-management/doc-management/shared/utils/doc-party-name.util';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { EDataType, IDataViewDetailsWithEntity } from '@shared/types';
import { IInvoiceGetBaseResponseDto } from '../types/invoice.dto';
import { buildInvoiceTaxGstAmountSegments } from './invoice-table-row.util';

/**
 * The invoice shown at the top of its dialogs (invoice list and PO Tracker). The amounts need the
 * `invoiceDialogAmounts` template.
 */
export function buildInvoiceRecordDetail(
  row: IInvoiceGetBaseResponseDto
): IDataViewDetailsWithEntity {
  return {
    details: [
      {
        status: {
          entryType: row.partyType,
          approvalStatus: row.approvalStatus,
        },
        entryData: [
          {
            label: 'Invoice Date',
            value: row.invoiceDate,
            type: EDataType.DATE,
            format: APP_CONFIG.DATE_FORMATS.DEFAULT,
          },
          {
            label: 'Invoice amounts',
            value: buildInvoiceTaxGstAmountSegments({
              invoiceNumber: row.invoiceNumber,
              taxableAmount: row.taxableAmount,
              tdsAmount: row.tdsAmount,
              tdsPercentage: row.tdsPercentage,
              gstAmount: row.gstAmount,
              gstPercentage: row.gstPercentage,
              isGstHold: row.isGstHold,
              gstStatus: row.gstStatus,
              isSales: row.partyType === EDocContext.SALES,
              totalAmount: row.totalAmount,
            }),
            customTemplateKey: 'invoiceDialogAmounts',
          },
          {
            label: 'Attachment(s)',
            value: row.fileKey ? [row.fileKey] : [],
            type: EDataType.ATTACHMENTS,
          },
        ],
      },
    ],
    entity: {
      name: formatDocParties(row.contractor, row.vendor),
      subtitle: row.invoiceNumber ?? 'No Invoice',
    },
  };
}
