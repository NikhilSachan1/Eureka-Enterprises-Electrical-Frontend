import {
  IProfitabilityPayment,
  IProjectProfitabilityReport,
  TProfitabilityCashEntry,
} from '../types/project-profitability.interface';

/** Every payment of the project, oldest first. */
export function buildPayments(
  report: IProjectProfitabilityReport
): IProfitabilityPayment[] {
  return report.cashEntries.map(entry => ({
    group: entry.kind,
    type: typeText(entry),
    date: entry.date,
    purpose: purposeText(entry),
    partyName: entry.partyName ?? '—',
    reference: referenceText(entry),
    moneyIn: entry.direction === 'IN' ? entry.amount : 0,
    moneyOut: entry.direction === 'OUT' ? entry.amount : 0,
  }));
}

/** "Nov 2026" from YYYY-MM-DD or YYYY-MM. */
function monthText(value: string): string {
  // As a local date, so the month never shifts with the time zone.
  const [year, month] = value.split('-').map(Number);
  return MONTH_FORMAT.format(new Date(year, month - 1, 1));
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function typeText(entry: TProfitabilityCashEntry): string {
  switch (entry.kind) {
    case 'SALARY':
      return 'Salary';
    case 'TDS':
      return 'TDS';
    case 'EXPENSE':
      return 'Site expenses';
    case 'FUEL':
      return 'Fuel';
    case 'GST':
      return entry.direction === 'IN' ? 'Vendor GST' : 'Contractor GST';
    case 'TDS_CREDIT':
      return 'Contractor TDS';
    default:
      if (isReturn(entry)) {
        return 'Refund';
      }
      if (entry.advanceNumber) {
        return 'Advance';
      }
      return entry.isGst ? 'GST' : 'Payment';
  }
}

function purposeText(entry: TProfitabilityCashEntry): string {
  const month = entry.period ? monthText(entry.period) : '';
  switch (entry.kind) {
    case 'SALARY':
      return `Salary of ${month}${entry.days ? `, ${entry.days} days` : ''}`;
    case 'TDS':
      return month ? `TDS of ${month} deposited` : 'TDS deposited';
    case 'EXPENSE':
      return 'Money given for site expenses';
    case 'FUEL':
      return 'Money given for fuel';
    case 'GST':
      return `GST of ${billText(entry)}, verified`;
    case 'TDS_CREDIT':
      return `TDS of ${billText(entry)}, verified`;
    default: {
      const back = isReturn(entry) ? ' returned' : '';
      if (entry.advanceNumber) {
        return `Advance ${entry.advanceNumber}${back}`;
      }
      const bill = entry.invoiceNumber?.trim()
        ? `Invoice ${entry.invoiceNumber}`
        : 'Payment';
      return `${bill}${entry.isGst ? ' (GST)' : ''}${back}`;
    }
  }
}

function billText(entry: TProfitabilityCashEntry): string {
  const number = entry.invoiceNumber?.trim();
  return number ? `invoice ${number}` : 'an invoice';
}

function referenceText(entry: TProfitabilityCashEntry): string {
  const utr = entry.utrNumber?.trim();
  if (utr) {
    return utr;
  }
  return (entry.paymentMode ?? '').replace(/_/g, ' ').toUpperCase();
}

/** Money going the other way of its kind: given back to the contractor, or back from a vendor. */
function isReturn(entry: TProfitabilityCashEntry): boolean {
  return (entry.kind === 'CONTRACTOR') !== (entry.direction === 'IN');
}

const MONTH_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
});
