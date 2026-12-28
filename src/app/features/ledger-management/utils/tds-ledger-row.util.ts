import { TDS_LEDGER_STATUS_LABELS } from '../config/tds-ledger.config';
import {
  ITdsLedgerRecordDto,
  ITdsLedgerTotalsDto,
} from '../types/tds-ledger.dto';
import {
  ITdsLedgerSideConfig,
  ITdsLedgerTableRow,
  ITdsLedgerTotalFigure,
} from '../types/tds-ledger.interface';

/** One TDS ledger row: the API record plus the labels the table shows. */
export function buildTdsLedgerTableRow(
  record: ITdsLedgerRecordDto
): ITdsLedgerTableRow {
  return {
    id: record.id,
    partyName: record.partyName ?? '—',
    docWorkspaceContext: {
      companyName: record.companyName ?? '—',
      projectName: record.siteName ?? '—',
      siteLocationSubtitle: [record.siteCity, record.siteState]
        .filter(Boolean)
        .join(', '),
    },
    invoiceNumber: record.invoiceNumber ?? '—',
    invoiceDate: record.invoiceDate,
    taxableAmount: record.taxableAmount,
    tdsAmount: record.tdsAmount,
    tdsAmountNote:
      record.tdsPercentage === null ? '' : `${Number(record.tdsPercentage)}%`,
    depositedOn: record.depositedOn,
    challanUtr: record.challanUtr,
    verifiedAt: record.verifiedAt,
    statusLabel: TDS_LEDGER_STATUS_LABELS[record.status],
  };
}

const entriesLabel = (count: number): string =>
  `${count} ${count === 1 ? 'entry' : 'entries'}`;

/** Totals strip: deducted, deposited (vendor only), verified and pending. */
export function buildTdsLedgerTotalFigures(
  totals: ITdsLedgerTotalsDto,
  sideConfig: ITdsLedgerSideConfig
): ITdsLedgerTotalFigure[] {
  return [
    {
      label: 'TDS deducted',
      value: totals.tdsAmount,
      hint: entriesLabel(totals.entries),
      tone: 'total',
    },
    ...(sideConfig.hasChallan
      ? [
          {
            label: 'Challan deposited',
            value: totals.depositedAmount,
            hint: 'Paid from the TDS Bank Account',
            tone: 'deposited' as const,
          },
        ]
      : []),
    {
      label: `Verified (${sideConfig.verifyForm})`,
      value: totals.verifiedAmount,
      hint: `Seen in ${sideConfig.verifyForm}`,
      tone: 'verified',
    },
    {
      label: 'Pending',
      value: totals.pendingAmount,
      hint: sideConfig.pendingHint,
      tone: 'pending',
    },
  ];
}
