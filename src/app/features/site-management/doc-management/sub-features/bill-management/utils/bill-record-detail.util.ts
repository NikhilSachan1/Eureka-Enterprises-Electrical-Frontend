import type {
  IDataViewDetails,
  IDataViewDetailsWithEntity,
} from '@shared/types';
import type { IBillRow } from '../types/bill.interface';

type TEntry = IDataViewDetails['entryData'][number];

/** The row's project and document numbers; what the row does not have is left out. */
function billDocumentEntries(row: IBillRow): TEntry[] {
  const documents: [string, string | null | undefined][] = [
    ['Project Name', row.projectName ?? undefined],
    ['PO Number', row.poNumber],
    ['Advance No.', row.advance?.advanceNumber ?? undefined],
    // `null` is a saved "No JMC" / "No report" entry, `undefined` is none at all.
    ['JMC Number', row.jmcId ? (row.jmcNumber ?? 'No JMC') : undefined],
    [
      'Report No.',
      row.reportId ? (row.reportNumber ?? 'No report') : undefined,
    ],
    ['Invoice No.', row.invoiceNumber ?? undefined],
  ];
  return documents
    .filter(([, value]) => value !== undefined)
    .map(([label, value]) => ({ label, value }));
}

/** What a dialog of the tracker is opened on: the party, the project and the document numbers. */
export function buildBillRecordDetail(
  row: IBillRow
): IDataViewDetailsWithEntity {
  return {
    details: [{ entryData: billDocumentEntries(row) }],
    entity: {
      name: row.partyName ?? '—',
      subtitle:
        row.invoiceNumber ??
        row.jmcNumber ??
        row.advance?.advanceNumber ??
        row.poNumber,
    },
  };
}

/** Another tab's record summary, with the row's project and document numbers first. */
export function withBillDocuments(
  detail: IDataViewDetailsWithEntity,
  row: IBillRow
): IDataViewDetailsWithEntity {
  return {
    ...detail,
    details: detail.details.map(entry => {
      const shown = new Set(entry.entryData.map(({ label }) => label));
      return {
        ...entry,
        entryData: [
          ...billDocumentEntries(row).filter(
            ({ label, value }) =>
              !shown.has(label) && value !== detail.entity?.subtitle
          ),
          ...entry.entryData,
        ],
      };
    }),
  };
}
