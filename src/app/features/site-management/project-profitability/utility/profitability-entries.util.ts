import { PROFITABILITY_PAYMENT_GROUPS } from '../constants/profitability-entries.constants';
import {
  IProfitabilityEntryColumn,
  IProfitabilityEntryRow,
  IProfitabilityEntryTable,
} from '../types/profitability-detail.interface';
import {
  IProfitabilityCalcLine,
  IProfitabilityPayment,
  IProjectProfitabilityReport,
  TProfitabilityParty,
  TProfitabilityPaymentFilter,
} from '../types/project-profitability.interface';
import { vendorPending } from './profitability-ledger.util';
import {
  calcLines,
  countLabel,
  inr,
  round2,
} from './profitability-number.util';

/** A row before it joins the ledger: it adds to the balance (`plus`) or takes from it. */
interface IPartyEntry {
  party: string;
  row: Omit<IProfitabilityEntryRow, 'key' | 'title' | 'amounts'>;
  plus: number;
  minus: number;
}

/** The open tab as a ledger: every payment, or a party's bills and payments together. */
export function buildEntryTable(
  report: IProjectProfitabilityReport,
  payments: IProfitabilityPayment[],
  party: TProfitabilityPaymentFilter,
  categoryLabel: (category: string) => string
): IProfitabilityEntryTable {
  switch (party) {
    case 'all':
      return allPaymentsTable(payments);
    case 'contractor':
      return contractorTable(report, payments);
    case 'vendor':
      return vendorTable(report, payments);
    case 'salary':
      return salaryTable(report, payments);
    case 'gst':
      return gstTable(report, payments);
    default:
      return staffTable(report, payments, categoryLabel);
  }
}

// ── Every payment ───────────────────────────────────────────────────────────

function allPaymentsTable(
  payments: IProfitabilityPayment[]
): IProfitabilityEntryTable {
  let balance = 0;
  const rows = payments.map((payment, index): IProfitabilityEntryRow => {
    balance = round2(balance + payment.moneyOut - payment.moneyIn);
    return {
      ...paymentRow(payment),
      key: `${index}`,
      title: payment.partyName,
      amounts: { in: payment.moneyIn, out: payment.moneyOut, balance },
      notes: {},
    };
  });
  return {
    columns: [
      { key: 'in', label: 'Money in', kind: 'in' },
      { key: 'out', label: 'Money out', kind: 'out' },
      { key: 'balance', label: 'Our money so far', kind: 'balance' },
    ],
    referenceLabel: 'UTR / mode',
    rows,
    totals: { ...sumAmounts(rows, ['in', 'out']), balance },
    closing: [],
  };
}

// ── Bills and payments of a party, together ─────────────────────────────────

function contractorTable(
  report: IProjectProfitabilityReport,
  payments: IProfitabilityPayment[]
): IProfitabilityEntryTable {
  const invoices =
    report.metaSummary.salesSummary.salesInvoiceSummary.invoiceSummary;
  const { contractorAdvance, moneyIn } = report.profitabilitySummary;
  const table = partyTable(
    [
      ...invoices.map(invoice =>
        invoiceEntry(
          { ...invoice, party: invoice.clientName, tags: [] },
          'contractor'
        )
      ),
      ...paymentEntries(payments, 'contractor'),
    ],
    [
      { key: 'plus', label: 'Billed', kind: 'plain' },
      { key: 'minus', label: 'Received', kind: 'in' },
      { key: 'balance', label: 'Balance', kind: 'balance' },
    ],
    'Advance with us'
  );
  return {
    ...table,
    closing: closingLines(
      table.totals['balance'],
      [
        ['Their advance not billed yet', contractorAdvance.advanceAmount],
        ['Advance we kept', moneyIn.contractorAdvanceRetained],
      ],
      report.paymentSummary.salesPaymentSummary.outstandingReceivableAmount
    ),
  };
}

function vendorTable(
  report: IProjectProfitabilityReport,
  payments: IProfitabilityPayment[]
): IProfitabilityEntryTable {
  const invoices =
    report.metaSummary.purchaseSummary.vendorInvoiceSummary.invoiceSummary;
  const { vendorBank, costs } = report.profitabilitySummary;
  const table = partyTable(
    [
      ...invoices.map(invoice =>
        invoiceEntry(
          {
            ...invoice,
            party: invoice.vendorName,
            tags: invoice.vendorType === 'FREELANCER' ? ['Freelancer'] : [],
          },
          'vendor'
        )
      ),
      ...paymentEntries(payments, 'vendor'),
    ],
    [
      { key: 'plus', label: 'Billed', kind: 'plain' },
      { key: 'minus', label: 'Paid', kind: 'out' },
      { key: 'balance', label: 'Balance', kind: 'balance' },
    ],
    'Advance with vendors'
  );
  return {
    ...table,
    closing: closingLines(
      table.totals['balance'],
      [
        ['Our advance, bill still to come', vendorBank.advanceWithVendors],
        ['Advance written off', costs.advanceLoss],
      ],
      vendorPending(report)
    ),
  };
}

function salaryTable(
  report: IProjectProfitabilityReport,
  payments: IProfitabilityPayment[]
): IProfitabilityEntryTable {
  return partyTable(
    [
      ...report.expenseSummary.employeeCost.employeeWiseSummary.map(
        (row): IPartyEntry => ({
          party: row.employeeName,
          row: {
            date: null,
            subtitle: `Salary for ${countLabel(row.workingDays, 'day')} here, about ${inr(row.perDayCost)} a day`,
            icon: 'pi pi-calendar',
            tone: 'employee',
            type: 'Salary earned',
            tags: [],
            reference: row.employeeCode ?? '',
            notes: {},
          },
          plus: row.allocatedAmount,
          minus: 0,
        })
      ),
      ...paymentEntries(payments, 'salary'),
    ],
    [
      { key: 'plus', label: 'Salary', kind: 'plain' },
      { key: 'minus', label: 'Paid', kind: 'out' },
      { key: 'balance', label: 'Balance', kind: 'balance' },
    ],
    'Paid extra',
    true
  );
}

function staffTable(
  report: IProjectProfitabilityReport,
  payments: IProfitabilityPayment[],
  categoryLabel: (category: string) => string
): IProfitabilityEntryTable {
  const { regularExpense, fuelExpense } =
    report.expenseSummary.operationalExpense;
  const spent = {
    date: null,
    tags: [],
    notes: {},
  };
  return partyTable(
    [
      // Money given adds to what is with them.
      ...paymentEntries(payments, 'staff').map(entry => ({
        ...entry,
        plus: entry.minus,
        minus: 0,
      })),
      ...regularExpense.employeeWiseSummary.map(
        (row): IPartyEntry => ({
          party: row.employeeName,
          row: {
            ...spent,
            subtitle: `Spent so far on ${categoryLabel(row.expenseType)}`,
            icon: 'pi pi-receipt',
            tone: 'expense',
            type: 'Spent',
            reference: row.employeeCode,
          },
          plus: 0,
          minus: row.expenseAmount,
        })
      ),
      ...fuelExpense.employeeWiseSummary.map(
        (row): IPartyEntry => ({
          party: row.employeeName,
          row: {
            ...spent,
            subtitle: `Fuel so far for vehicle ${row.vehicleNumber}`,
            icon: 'pi pi-car',
            tone: 'fuel',
            type: 'Spent',
            reference: row.employeeCode,
          },
          plus: 0,
          minus: row.expenseAmount,
        })
      ),
    ],
    [
      { key: 'plus', label: 'Given', kind: 'out' },
      { key: 'minus', label: 'Spent', kind: 'plain' },
      { key: 'balance', label: 'Balance', kind: 'balance' },
    ],
    'Staff’s own money'
  );
}

/** GST we have to give: on our bills, less the GST on vendor bills, less what is verified. */
function gstTable(
  report: IProjectProfitabilityReport,
  payments: IProfitabilityPayment[]
): IProfitabilityEntryTable {
  const { salesSummary, purchaseSummary } = report.metaSummary;
  const gstEntry = (
    invoice: {
      invoiceNumber: string;
      invoiceDate: string;
      poNumber: string;
      taxableAmount: number;
      gstAmount: number;
    },
    party: string,
    isOurs: boolean
  ): IPartyEntry => ({
    party,
    row: {
      date: invoice.invoiceDate,
      subtitle: `Invoice ${invoice.invoiceNumber} of ${inr(invoice.taxableAmount)}`,
      icon: isOurs ? 'pi pi-file-export' : 'pi pi-file-import',
      tone: isOurs ? 'pending' : 'vendor',
      type: isOurs ? 'Contractor GST' : 'Vendor GST',
      tags: [],
      reference: invoice.poNumber,
      notes: {},
    },
    plus: isOurs ? invoice.gstAmount : -invoice.gstAmount,
    minus: 0,
  });
  return partyTable(
    [
      ...salesSummary.salesInvoiceSummary.invoiceSummary.map(invoice =>
        gstEntry(invoice, invoice.clientName, true)
      ),
      // A freelancer's GST gives no credit.
      ...purchaseSummary.vendorInvoiceSummary.invoiceSummary
        .filter(invoice => invoice.vendorType !== 'FREELANCER')
        .map(invoice => gstEntry(invoice, invoice.vendorName, false)),
      ...paymentEntries(payments, 'gst'),
    ].filter(entry => entry.plus || entry.minus),
    [
      { key: 'plus', label: 'GST to give', kind: 'plain' },
      { key: 'minus', label: 'Verified', kind: 'out' },
      { key: 'balance', label: 'Balance', kind: 'balance' },
    ],
    'Vendor GST is more'
  );
}

// ── Helpers ─────────────────────────────────────────────────────────────────

/** A party tab as one ledger, oldest first, with a running balance. */
function partyTable(
  entries: IPartyEntry[],
  columns: IProfitabilityEntryColumn[],
  minusNote: string,
  /** Totals the API sends without a date open the ledger, or close it. */
  undatedFirst = false
): IProfitabilityEntryTable {
  const orderOf = ({ row }: IPartyEntry): string =>
    row.date ?? (undatedFirst ? '' : '~');
  let balance = 0;
  // On one day a bill comes before its payment: the sort keeps the order they are given in.
  const rows = [...entries]
    .sort((a, b) => {
      const [first, second] = [orderOf(a), orderOf(b)];
      return first === second ? 0 : first < second ? -1 : 1;
    })
    .map(({ party, row, plus, minus }, index): IProfitabilityEntryRow => {
      balance = round2(balance + plus - minus);
      return {
        ...row,
        key: `${index}`,
        title: party,
        amounts: { plus, minus, balance },
        notes: balance < 0 ? { ...row.notes, balance: minusNote } : row.notes,
      };
    });
  return {
    columns,
    referenceLabel: 'Reference',
    rows,
    totals: { ...sumAmounts(rows, ['plus', 'minus']), balance },
    closing: [],
  };
}

/** A bill at what has to move for it. The contractor's TDS never comes to us; the vendor's we pay. */
function invoiceEntry(
  invoice: {
    party: string;
    invoiceNumber: string;
    invoiceDate: string;
    poNumber: string;
    taxableAmount: number;
    gstAmount: number;
    tdsAmount: number;
    invoiceAmount: number;
    settledAmount: number;
    outstandingAmount: number;
    isGstHold: boolean;
    /** Contractor TDS that has come in as credit: it shows as received, so it is billed too. */
    tdsVerifiedAmount?: number;
    tags: string[];
  },
  side: 'contractor' | 'vendor'
): IPartyEntry {
  const isOurs = side === 'contractor';
  const parts = [
    `${inr(invoice.taxableAmount)} + GST ${inr(invoice.gstAmount)}`,
    ...(invoice.tdsAmount
      ? [
          isOurs
            ? invoice.tdsVerifiedAmount
              ? ` (TDS ${inr(invoice.tdsAmount)} verified)`
              : ` − TDS ${inr(invoice.tdsAmount)}`
            : ` (TDS ${inr(invoice.tdsAmount)} inside)`,
        ]
      : []),
  ];
  return {
    party: invoice.party,
    row: {
      date: invoice.invoiceDate,
      subtitle: `Invoice ${invoice.invoiceNumber}: ${parts.join('')}`,
      icon: isOurs ? 'pi pi-file-export' : 'pi pi-file-import',
      tone: isOurs ? 'pending' : 'vendor',
      type: 'Invoice',
      tags: [...invoice.tags, ...(invoice.isGstHold ? ['GST on hold'] : [])],
      reference: `PO ${invoice.poNumber}`,
      notes: {
        plus:
          invoice.outstandingAmount <= 0.5
            ? 'Settled'
            : `${inr(invoice.outstandingAmount)} pending`,
      },
    },
    plus: isOurs
      ? round2(
          invoice.invoiceAmount -
            invoice.tdsAmount +
            (invoice.tdsVerifiedAmount ?? 0)
        )
      : invoice.invoiceAmount,
    minus: 0,
  };
}

/** A party's payments; money going back shows as a minus. */
function paymentEntries(
  payments: IProfitabilityPayment[],
  party: TProfitabilityParty
): IPartyEntry[] {
  return payments
    .filter(
      payment => PROFITABILITY_PAYMENT_GROUPS[payment.group].party === party
    )
    .map(payment => ({
      party: payment.partyName,
      row: paymentRow(payment),
      plus: 0,
      minus: round2(
        party === 'contractor'
          ? payment.moneyIn - payment.moneyOut
          : payment.moneyOut - payment.moneyIn
      ),
    }));
}

function paymentRow(payment: IProfitabilityPayment): IPartyEntry['row'] {
  const { icon, tone } = PROFITABILITY_PAYMENT_GROUPS[payment.group];
  return {
    date: payment.date,
    subtitle: payment.purpose,
    icon,
    tone,
    type: payment.type,
    tags: [],
    reference: payment.reference,
    notes: {},
  };
}

/** From the closing balance to the pending figure the rest of the page shows. */
function closingLines(
  balance: number,
  advances: [label: string, amount: number][],
  pending: number
): IProfitabilityCalcLine[] {
  const rest = round2(
    pending - balance - advances.reduce((sum, [, amount]) => sum + amount, 0)
  );
  const lines = calcLines(['Balance', balance], ...advances, [
    'Other adjustments',
    rest,
  ]);
  return lines.length > 1
    ? [...lines, { op: '=', label: 'Still pending', amount: pending }]
    : [];
}

function sumAmounts(
  rows: IProfitabilityEntryRow[],
  keys: string[]
): Record<string, number> {
  return Object.fromEntries(
    keys.map(key => [
      key,
      round2(rows.reduce((sum, row) => sum + row.amounts[key], 0)),
    ])
  );
}
