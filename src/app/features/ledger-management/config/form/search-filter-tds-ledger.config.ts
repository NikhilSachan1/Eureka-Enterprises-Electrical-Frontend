import {
  EDataType,
  ETableFilterMatchMode,
  ITableSearchFilterFormConfig,
  ITableSearchFilterInputFieldsConfig,
} from '@shared/types';
import {
  ITdsLedgerSearchFilterFormDto,
  ITdsLedgerSideConfig,
} from '../../types/tds-ledger.interface';
import { createTdsLedgerStatusOptions } from '../tds-ledger.config';
import { createInvoiceLedgerSearchFilterConfig } from './search-filter-invoice-ledger.config';

/**
 * The party ledger's filters (party, company, project, quarter, dates, search), with the TDS
 * status in place of the payment status.
 */
export function createTdsLedgerSearchFilterConfig(
  sideConfig: ITdsLedgerSideConfig
): ITableSearchFilterFormConfig<ITdsLedgerSearchFilterFormDto> {
  const ledger = createInvoiceLedgerSearchFilterConfig(sideConfig.ledgerSide);
  const {
    partyName,
    companyName,
    projectName,
    quarter,
    dateRange,
    globalSearch,
  } = ledger.fields;

  const fields: ITableSearchFilterInputFieldsConfig<ITdsLedgerSearchFilterFormDto> =
    {
      // Its own URL key per side, so a contractor picked on one tab is not sent as a vendor on
      // the other (the filters stay in the URL when the tab changes).
      partyName: {
        ...partyName,
        queryParamKey: `${sideConfig.partyLabel.toLowerCase()}Name`,
      },
      companyName,
      projectName,
      quarter,
      tdsStatus: {
        fieldType: EDataType.MULTI_SELECT,
        id: 'tdsStatus',
        fieldName: 'tdsStatus',
        label: 'TDS Status',
        multiSelectConfig: {
          optionsDropdown: createTdsLedgerStatusOptions(sideConfig),
          haveFilter: false,
          showToggleAll: false,
        },
        matchmode: ETableFilterMatchMode.IN,
      },
      dateRange: { ...dateRange, hint: 'Applies to invoice dates' },
      globalSearch: {
        ...globalSearch,
        hint: 'Search by invoice number',
      },
    };

  return { fields, buttons: ledger.buttons };
}
