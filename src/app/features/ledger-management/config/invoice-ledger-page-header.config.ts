import { ICONS } from '@shared/constants';
import {
  EButtonActionType,
  EButtonSeverity,
  EButtonVariant,
  IButtonConfig,
  IPageHeaderConfig,
} from '@shared/types';
import {
  EInvoiceLedgerExportFormat,
  EInvoiceLedgerView,
} from '../types/invoice-ledger.enum';
import { IInvoiceLedgerSideConfig } from '../types/invoice-ledger.interface';

/** Export bar under the filters. */
export const INVOICE_LEDGER_TABLE_BAR = {
  icon: ICONS.COMMON.BOOK,
  subtitle:
    'Every invoice matching your filters. Export it as a PDF, or as an interactive file that can be filtered again offline.',
};

/** Shown while the backend builds the export for the applied filters, per view and format. */
export const INVOICE_LEDGER_EXPORT_LOADING: Record<
  EInvoiceLedgerView,
  Record<EInvoiceLedgerExportFormat, { title: string; message: string }>
> = {
  [EInvoiceLedgerView.INVOICES]: {
    [EInvoiceLedgerExportFormat.PDF]: {
      title: 'Preparing ledger PDF',
      message:
        "We're building the ledger for the filters you applied. This will just take a moment.",
    },
    [EInvoiceLedgerExportFormat.INTERACTIVE]: {
      title: 'Preparing interactive file',
      message:
        "We're building a file you can open in any browser and filter by year, quarter, status and date.",
    },
  },
  [EInvoiceLedgerView.STATEMENT]: {
    [EInvoiceLedgerExportFormat.PDF]: {
      title: 'Preparing account statement PDF',
      message:
        "We're building the account statement for the filters you applied. This will just take a moment.",
    },
    [EInvoiceLedgerExportFormat.INTERACTIVE]: {
      title: 'Preparing interactive statement',
      message:
        "We're building a file you can open in any browser and filter by year, quarter, voucher type and date.",
    },
  },
};

/** Per view: what the export buttons say when disabled, and the interactive file's tooltip. */
const INVOICE_LEDGER_EXPORT_TEXT: Record<
  EInvoiceLedgerView,
  { empty: string; interactiveTooltip: string }
> = {
  [EInvoiceLedgerView.INVOICES]: {
    empty: 'No invoices match the applied filters.',
    interactiveTooltip:
      'One file that opens in any browser, with its own year, quarter, status and date filters',
  },
  [EInvoiceLedgerView.STATEMENT]: {
    empty: 'No entries in this account for the applied filters.',
    interactiveTooltip:
      'One file that opens in any browser, with its own year, quarter, voucher type and date filters; the opening and closing follow the dates',
  },
};

export function createInvoiceLedgerPageHeaderConfig(
  sideConfig: IInvoiceLedgerSideConfig
): IPageHeaderConfig {
  return {
    title: sideConfig.title,
    subtitle: sideConfig.subtitle,
    showFinancialYear: true,
    showHeaderButton: false,
  };
}

/**
 * Both exports, shown under the filters because they hold exactly what the filters match:
 * the PDF, and the interactive file — of the invoices or of the account statement, whichever
 * view is open. Disabled while nothing matches.
 */
export function createInvoiceLedgerExportButtonConfigs(
  hasRecords: boolean,
  view: EInvoiceLedgerView = EInvoiceLedgerView.INVOICES
): { format: EInvoiceLedgerExportFormat; button: Partial<IButtonConfig> }[] {
  const text = INVOICE_LEDGER_EXPORT_TEXT[view];
  const disabled = {
    disabled: !hasRecords,
    disabledTooltip: hasRecords ? undefined : text.empty,
  };
  return [
    {
      format: EInvoiceLedgerExportFormat.INTERACTIVE,
      button: {
        id: EButtonActionType.DOWNLOAD,
        actionName: EButtonActionType.DOWNLOAD,
        label: 'Interactive file',
        icon: ICONS.COMMON.TABLE,
        severity: EButtonSeverity.PRIMARY,
        variant: EButtonVariant.OUTLINED,
        tooltip: text.interactiveTooltip,
        ...disabled,
      },
    },
    {
      format: EInvoiceLedgerExportFormat.PDF,
      button: {
        id: EButtonActionType.DOWNLOAD,
        actionName: EButtonActionType.DOWNLOAD,
        label: 'Export PDF',
        icon: ICONS.MEDIA.PDF,
        severity: EButtonSeverity.PRIMARY,
        ...disabled,
      },
    },
  ];
}
