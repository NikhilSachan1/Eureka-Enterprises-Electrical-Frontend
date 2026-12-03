import { APP_CONFIG } from '@core/config';
import {
  EDataType,
  IDataTableConfig,
  IDataTableHeaderConfig,
  IEnhancedTableConfig,
} from '@shared/types';
import {
  IInvoiceLedgerSideConfig,
  IInvoiceLedgerStatementRow,
} from '../../types/invoice-ledger.interface';

const INVOICE_LEDGER_STATEMENT_TABLE_CONFIG: Partial<IDataTableConfig> = {
  emptyMessage: 'No entries in this account for the selected filters.',
};

/**
 * Debit / credit column, drawn by the page's `statementAmount` cell (blank when zero), tinted as
 * a section like the invoice-wise amounts: debit red, credit green.
 */
const moneyColumn = (
  field: 'debit' | 'credit',
  header: string
): Partial<IDataTableHeaderConfig> => ({
  field,
  header,
  columnStyleClass: `ledger-col ledger-col--${field}`,
  bodyTemplate: EDataType.CURRENCY,
  dataType: EDataType.NUMBER,
  currencyFormat: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
  customTemplateKey: 'statementAmount',
  showSort: false,
});

/**
 * Marg / Tally ledger columns. Only the date sorts (oldest or newest first); the running
 * balance is always worked out oldest first, so it stays right either way.
 */
function buildInvoiceLedgerStatementHeaders(
  sideConfig: IInvoiceLedgerSideConfig
): Partial<IDataTableHeaderConfig>[] {
  return [
    {
      field: 'date',
      header: 'Date',
      bodyTemplate: EDataType.DATE,
      dataType: EDataType.DATE,
      showSort: true,
      serverSideFilterAndSortConfig: { sortField: 'date' },
    },
    {
      // Party shown the same way as on the invoice-wise table and the contractor / vendor lists.
      field: 'partyName',
      header: `${sideConfig.partyLabel} Name`,
      bodyTemplate: EDataType.TEXT_WITH_SUBTITLE,
      showImage: true,
      dummyImageField: 'partyName',
      primaryFieldHighlight: true,
      showSort: false,
    },
    {
      // Same client / project cell as the invoice-wise table.
      field: 'docWorkspaceContext',
      header: 'Workspace overview',
      bodyTemplate: EDataType.TEXT,
      customTemplateKey: 'docWorkspaceContext',
      showSort: false,
    },
    {
      // The PO(s) of the entry; a payment can touch several.
      field: 'poNumbers',
      header: 'PO No.',
      customTemplateKey: 'statementPo',
      showSort: false,
    },
    {
      field: 'particulars',
      header: 'Particulars',
      customTemplateKey: 'statementParticulars',
      showSort: false,
    },
    {
      field: 'voucherType',
      header: 'Vch type',
      customTemplateKey: 'statementVoucherType',
      showSort: false,
    },
    {
      field: 'voucherNo',
      header: 'Vch no.',
      customTemplateKey: 'statementVoucherNo',
      showSort: false,
    },
    moneyColumn('debit', 'Debit'),
    moneyColumn('credit', 'Credit'),
    {
      field: 'balance',
      header: 'Balance',
      bodyTemplate: EDataType.CURRENCY,
      dataType: EDataType.NUMBER,
      currencyFormat: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
      customTemplateKey: 'statementBalance',
      showSort: false,
    },
  ];
}

export function createInvoiceLedgerStatementTableEnhancedConfig(
  sideConfig: IInvoiceLedgerSideConfig
): IEnhancedTableConfig<IInvoiceLedgerStatementRow> {
  return {
    tableConfig: INVOICE_LEDGER_STATEMENT_TABLE_CONFIG,
    headers: buildInvoiceLedgerStatementHeaders(sideConfig),
    rowActions: [],
    bulkActions: [],
  };
}
