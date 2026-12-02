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

/** Debit / credit column, drawn by the page's `ledgerAmount` cell (blank when zero). */
const moneyColumn = (
  field: string,
  header: string
): Partial<IDataTableHeaderConfig> => ({
  field,
  header,
  bodyTemplate: EDataType.CURRENCY,
  dataType: EDataType.NUMBER,
  currencyFormat: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
  customTemplateKey: 'statementAmount',
  showSort: false,
});

/** Marg / Tally ledger columns; the order of vouchers is fixed (date order), so nothing sorts. */
function buildInvoiceLedgerStatementHeaders(
  sideConfig: IInvoiceLedgerSideConfig
): Partial<IDataTableHeaderConfig>[] {
  return [
    {
      field: 'date',
      header: 'Date',
      bodyTemplate: EDataType.DATE,
      dataType: EDataType.DATE,
      showSort: false,
    },
    {
      field: 'partyName',
      header: `${sideConfig.partyLabel} Name`,
      showSort: false,
    },
    {
      field: 'particulars',
      header: 'Particulars',
      customTemplateKey: 'statementParticulars',
      showSort: false,
    },
    { field: 'voucherType', header: 'Vch type', showSort: false },
    { field: 'voucherNo', header: 'Vch no.', showSort: false },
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
