import { APP_CONFIG } from '@core/config';
import {
  EDataType,
  IDataTableConfig,
  IDataTableHeaderConfig,
  IEnhancedTableConfig,
} from '@shared/types';
import {
  ITdsLedgerSideConfig,
  ITdsLedgerTableRow,
} from '../../types/tds-ledger.interface';

const TDS_LEDGER_TABLE_CONFIG: Partial<IDataTableConfig> = {
  emptyMessage: 'No TDS found for the selected filters.',
};

function buildTdsLedgerHeaders(
  sideConfig: ITdsLedgerSideConfig
): Partial<IDataTableHeaderConfig>[] {
  return [
    {
      field: 'partyName',
      header: `${sideConfig.partyLabel} Name`,
      bodyTemplate: EDataType.TEXT_WITH_SUBTITLE,
      showImage: true,
      dummyImageField: 'partyName',
      primaryFieldHighlight: true,
      showSort: false,
    },
    {
      field: 'docWorkspaceContext',
      header: 'Workspace overview',
      bodyTemplate: EDataType.TEXT,
      customTemplateKey: 'docWorkspaceContext',
      showSort: false,
    },
    {
      field: 'invoiceNumber',
      header: 'Invoice No.',
      primaryFieldHighlight: true,
      showSort: true,
      serverSideFilterAndSortConfig: { sortField: 'invoiceNumber' },
    },
    {
      field: 'invoiceDate',
      header: 'Invoice date',
      bodyTemplate: EDataType.DATE,
      dataType: EDataType.DATE,
      showSort: true,
      serverSideFilterAndSortConfig: { sortField: 'invoiceDate' },
    },
    {
      field: 'taxableAmount',
      header: 'Taxable value',
      bodyTemplate: EDataType.CURRENCY,
      dataType: EDataType.NUMBER,
      currencyFormat: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
      showSort: true,
      serverSideFilterAndSortConfig: { sortField: 'taxableAmount' },
    },
    {
      // TDS amount with its rate underneath.
      field: 'tdsAmount',
      header: 'TDS',
      bodyTemplate: EDataType.CURRENCY,
      dataType: EDataType.NUMBER,
      currencyFormat: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
      customTemplateKey: 'tdsAmount',
      showSort: true,
      serverSideFilterAndSortConfig: { sortField: 'tdsAmount' },
    },
    ...(sideConfig.hasChallan
      ? [
          {
            // Challan deposit date and UTR.
            field: 'depositedOn',
            header: 'Challan',
            customTemplateKey: 'tdsChallan',
            showSort: true,
            serverSideFilterAndSortConfig: { sortField: 'depositedOn' },
          },
        ]
      : []),
    {
      field: 'verifiedAt',
      header: `Verified (${sideConfig.verifyForm})`,
      customTemplateKey: 'tdsVerified',
      showSort: true,
      serverSideFilterAndSortConfig: { sortField: 'verifiedAt' },
    },
    {
      field: 'statusLabel',
      header: 'Status',
      bodyTemplate: EDataType.STATUS,
      showSort: false,
    },
  ];
}

export function createTdsLedgerTableEnhancedConfig(
  sideConfig: ITdsLedgerSideConfig
): IEnhancedTableConfig<ITdsLedgerTableRow> {
  return {
    tableConfig: TDS_LEDGER_TABLE_CONFIG,
    headers: buildTdsLedgerHeaders(sideConfig),
    rowActions: [],
    bulkActions: [],
  };
}
