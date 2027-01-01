import {
  PROFITABILITY_DUES_LABEL,
  PROFITABILITY_WORKING_LIST_MAX,
} from '../constants/profitability-working.constants';
import {
  IProfitabilityVendorTotal,
  IProfitabilityWorkingSegment,
  IProfitabilityWorkingSplit,
  IProfitabilityWorkingGroup,
  IProfitabilityWorkingRow,
  IProjectProfitabilityReport,
  TProfitabilitySalesInvoice as TSalesInvoice,
  TProfitabilityVendorInvoice as TVendorInvoice,
} from '../types/project-profitability.interface';

/** Below this an amount is treated as nothing (paise rounding). */
const EPSILON = 0.5;

/**
 * The working behind every statement line, keyed by line key: how the figure is built from the
 * invoices, payments, advances and staff money, and what is counted, left out or for reference.
 */
export function buildStatementWorking(
  report: IProjectProfitabilityReport
): Record<string, IProfitabilityWorkingGroup[]> {
  return {
    received: receivedWorking(report),
    'contractor-tds': contractorTdsWorking(report),
    in: moneyInWorking(report),
    purchase: purchaseWorking(report),
    'freelancer-gst': freelancerGstWorking(report),
    'advance-loss': advanceLossWorking(report),
    employee: salaryWorking(report),
    expense: expenseWorking(report),
    fuel: fuelWorking(report),
    gst: salesGstWorking(report),
    net: netWorking(report),
  };
}

/**
 * The bar on top of a line's working: where its starting amount went — counted in the line,
 * left out of it, or counted on another line.
 */
export function buildStatementSplits(
  report: IProjectProfitabilityReport
): Record<string, IProfitabilityWorkingSplit | undefined> {
  const profit = report.profitabilitySummary;
  const pay = report.paymentSummary.salesPaymentSummary;
  const invoices = vendorInvoices(report);
  const freelancer = invoices.filter(isFreelancer);
  const ops = report.expenseSummary.operationalExpense;
  const advance = profit.vendorAdvance;
  const gap = otherReceipts(report);

  return {
    received: split(
      `${countLabel(salesInvoices(report).length, 'sales invoice')} raised`,
      pay.totalInvoicedAmount + Math.max(gap, 0),
      [
        segment(
          'Received in bank',
          profit.moneyIn.bankReceived,
          'in',
          'counted'
        ),
        segment('TDS', pay.tdsDeductedAmount, 'info', 'on its own line'),
        segment(
          'Not received yet',
          pay.outstandingReceivableAmount,
          'out',
          'left out'
        ),
      ]
    ),
    purchase: split(
      `${countLabel(invoices.length, 'vendor invoice')} booked`,
      sum(invoices, 'invoiceAmount'),
      [
        segment('Taxable value', profit.costs.purchaseTaxable, 'in', 'counted'),
        segment(
          'Vendor GST',
          sum(invoices, 'gstAmount') - sum(freelancer, 'gstAmount'),
          'out',
          'left out · comes back as credit'
        ),
        segment(
          'Freelancer GST',
          sum(freelancer, 'gstAmount'),
          'info',
          'on its own line'
        ),
      ]
    ),
    expense: split('Given to site staff', profit.costs.expenseGiven, [
      segment(
        'Spent',
        Math.min(
          ops.regularExpense.totalRegularExpense,
          profit.costs.expenseGiven
        ),
        'in',
        'counted'
      ),
      segment(
        'Still with staff',
        profit.costs.expenseGiven - ops.regularExpense.totalRegularExpense,
        'in',
        'counted too — the money has left'
      ),
    ]),
    fuel: split('Given for fuel', profit.costs.fuelGiven, [
      segment(
        'Filled',
        Math.min(ops.fuelExpense.totalFuelExpense, profit.costs.fuelGiven),
        'in',
        'counted'
      ),
      segment(
        'Still with staff',
        profit.costs.fuelGiven - ops.fuelExpense.totalFuelExpense,
        'in',
        'counted too — the money has left'
      ),
    ]),
    'advance-loss': split('Advance paid to vendors', advance.paidAmount, [
      segment(
        'Adjusted into invoices',
        advance.adjustedAmount,
        'info',
        'in purchases'
      ),
      segment('Still with vendors', advance.advanceAmount, 'out', 'left out'),
      segment('Refunded', advance.refundedAmount, 'out', 'came back'),
      segment('Written off', advance.lossAmount, 'in', 'counted'),
    ]),
  };
}

/** A split, or nothing when there is no amount to split or only one part. */
function split(
  label: string,
  amount: number,
  segments: (IProfitabilityWorkingSegment | null)[]
): IProfitabilityWorkingSplit | undefined {
  const parts = segments.filter(
    (part): part is IProfitabilityWorkingSegment => part !== null
  );
  return amount >= 0.01 && parts.length > 1
    ? { label, amount: round2(amount), segments: parts }
    : undefined;
}

function segment(
  label: string,
  amount: number,
  status: IProfitabilityWorkingSegment['status'],
  note: string
): IProfitabilityWorkingSegment | null {
  return amount >= 0.01
    ? { label, amount: round2(amount), status, note }
    : null;
}

// ── Money in ────────────────────────────────────────────────────────────────

function receivedWorking(
  report: IProjectProfitabilityReport
): IProfitabilityWorkingGroup[] {
  const pay = report.paymentSummary.salesPaymentSummary;
  const profit = report.profitabilitySummary;
  const invoices = salesInvoices(report);
  const unpaid = invoices.filter(i => i.settledAmount <= EPSILON);
  const partPaid = invoices.filter(
    i => i.settledAmount > EPSILON && i.outstandingAmount > EPSILON
  );
  const gap = otherReceipts(report);

  const rows: IProfitabilityWorkingRow[] = [
    {
      op: '',
      label: `${countLabel(invoices.length, 'sales invoice')} raised`,
      amount: pay.totalInvoicedAmount,
      status: 'info',
      note: 'Taxable value + GST.',
    },
    {
      op: '−',
      label: 'TDS kept by the contractor',
      amount: pay.tdsDeductedAmount,
      status: 'info',
      note: 'Not paid into the bank — counted on its own line.',
    },
    {
      op: '−',
      label: 'Not received yet',
      amount: pay.outstandingReceivableAmount,
      status: 'out',
      note: 'Counts only when it reaches the bank.',
    },
    ...optional(sum(unpaid, 'outstandingAmount'), amount => ({
      op: '',
      sub: true,
      label: `${countLabel(unpaid.length, 'invoice')} not paid at all`,
      amount,
      status: 'out',
      note: invoiceNumbers(unpaid),
    })),
    ...optional(sum(partPaid, 'outstandingAmount'), amount => ({
      op: '',
      sub: true,
      label: `Balance left on ${countLabel(partPaid.length, 'part-paid invoice')}`,
      amount,
      status: 'out',
      note: invoiceNumbers(partPaid),
    })),
    ...optional(gap, amount => ({
      op: amount > 0 ? '+' : '−',
      label:
        amount > 0
          ? 'Other bank receipts'
          : 'Settled without money in the bank',
      amount: Math.abs(amount),
      status: amount > 0 ? 'in' : 'out',
      note:
        amount > 0
          ? 'Advances or receipts not tied to an invoice.'
          : 'Invoices marked settled against an earlier advance.',
    })),
    {
      op: '=',
      label: 'Received in bank',
      amount: profit.moneyIn.bankReceived,
      status: 'in',
      note: `${countLabel(profit.receiptCount, 'bank receipt')}.`,
    },
  ];

  const paid = invoices.filter(i => i.settledAmount > EPSILON);
  return [
    { kind: 'steps', rows },
    ...listGroup(
      'Received, invoice by invoice',
      paid,
      i => ({
        label: i.invoiceNumber,
        amount: i.settledAmount,
        status: 'in',
        note:
          i.outstandingAmount > EPSILON
            ? `${inr(i.outstandingAmount)} still to come`
            : 'Paid in full',
      }),
      'paid invoices'
    ),
  ];
}

function contractorTdsWorking(
  report: IProjectProfitabilityReport
): IProfitabilityWorkingGroup[] {
  const invoices = salesInvoices(report);
  const withTds = invoices.filter(i => i.tdsAmount > 0);
  return [
    {
      kind: 'steps',
      rows: [
        {
          op: '',
          label: `TDS on ${withTds.length} of ${countLabel(invoices.length, 'invoice')}`,
          amount: report.profitabilitySummary.moneyIn.contractorTds,
          status: 'in',
          note: 'Counted for every invoice raised — the contractor deposits it in our name (Form 26AS).',
        },
      ],
    },
    ...listGroup(
      'By invoice',
      withTds,
      i => ({
        label: i.invoiceNumber,
        amount: i.tdsAmount,
        status: 'in',
        note: `on taxable ${inr(i.taxableAmount)}`,
      }),
      'invoices'
    ),
  ];
}

function moneyInWorking(
  report: IProjectProfitabilityReport
): IProfitabilityWorkingGroup[] {
  const { moneyIn } = report.profitabilitySummary;
  return [
    {
      kind: 'steps',
      rows: [
        {
          op: '+',
          label: 'Received in bank',
          amount: moneyIn.bankReceived,
          status: 'in',
        },
        {
          op: '+',
          label: 'TDS kept by the contractor',
          amount: moneyIn.contractorTds,
          status: 'in',
        },
        ...(moneyIn.contractorAdvanceAdjusted
          ? [
              {
                op: '+' as const,
                label: 'Contractor advance adjusted in invoices',
                amount: moneyIn.contractorAdvanceAdjusted,
                status: 'in' as const,
              },
            ]
          : []),
        ...(moneyIn.contractorAdvanceRetained
          ? [
              {
                op: '+' as const,
                label: 'Contractor advance retained',
                amount: moneyIn.contractorAdvanceRetained,
                status: 'in' as const,
              },
            ]
          : []),
        {
          op: '=',
          label: 'Money in',
          amount: moneyIn.total,
          status: 'in',
        },
      ],
    },
  ];
}

// ── Costs ───────────────────────────────────────────────────────────────────

function purchaseWorking(
  report: IProjectProfitabilityReport
): IProfitabilityWorkingGroup[] {
  const invoices = vendorInvoices(report);
  const registered = invoices.filter(i => !isFreelancer(i));
  const freelancer = invoices.filter(isFreelancer);
  const pay = report.paymentSummary.purchasePaymentSummary;
  const advance = report.profitabilitySummary.vendorAdvance;
  const held = invoices.filter(i => i.isGstHold && i.outstandingAmount > 0);
  const tds = sum(invoices, 'tdsAmount');

  const build: IProfitabilityWorkingRow[] = [
    {
      op: '',
      label: `${countLabel(invoices.length, 'vendor invoice')} booked`,
      amount: sum(invoices, 'invoiceAmount'),
      status: 'info',
      note: 'Taxable value + GST, paid or not.',
    },
    {
      op: '−',
      label: `GST on ${countLabel(registered.length, 'GST-registered invoice')}`,
      amount: sum(registered, 'gstAmount'),
      status: 'out',
      note: 'Comes back as input credit against our sales GST, so it is not a cost.',
    },
    ...optional(sum(freelancer, 'gstAmount'), amount => ({
      op: '−',
      label: `GST on ${countLabel(freelancer.length, 'freelancer invoice')}`,
      amount,
      status: 'info',
      note: 'No credit — counted on its own line.',
    })),
    {
      op: '=',
      label: 'Taxable value',
      amount: report.profitabilitySummary.costs.purchaseTaxable,
      status: 'in',
      note:
        tds > 0
          ? `Includes ${inr(tds)} TDS we deducted — not paid to the vendor, we deposit it with the government.`
          : undefined,
    },
  ];

  const payment: IProfitabilityWorkingRow[] = [
    {
      op: '',
      label: 'Settled so far',
      amount: sum(invoices, 'settledAmount'),
      status: 'info',
      note: 'GST included.',
    },
    ...optional(pay.totalPaymentPaid, amount => ({
      op: '',
      sub: true,
      label: 'Paid by bank against invoices',
      amount,
      status: 'info',
    })),
    ...optional(pay.advanceAdjustedAmount, amount => ({
      op: '',
      sub: true,
      label: 'Adjusted from advances',
      amount,
      status: 'info',
    })),
    {
      op: '',
      label: 'Still to pay',
      amount: pay.outstandingPayableAmount,
      status: 'in',
      note: held.length
        ? `Already counted. ${countLabel(held.length, 'invoice')} with GST held until it shows in the GST summary: ${invoiceNumbers(held)}.`
        : 'Already counted — a purchase counts when the invoice is booked.',
    },
  ];

  const advanceRows: IProfitabilityWorkingRow[] = advance.paidAmount
    ? [
        {
          op: '',
          label: 'Advance paid to vendors by bank',
          amount: advance.paidAmount,
          status: 'info',
        },
        {
          op: '',
          sub: true,
          label: 'Adjusted into invoices',
          amount: advance.adjustedAmount,
          status: 'in',
          note: 'Counted through the taxable value of those invoices.',
        },
        ...optional(advance.advanceAmount, amount => ({
          op: '',
          sub: true,
          label: `Still with vendors (${countLabel(advance.advanceCount, 'advance')})`,
          amount,
          status: 'out',
          note: 'Not a cost until an invoice adjusts it.',
        })),
        ...optional(advance.refundedAmount, amount => ({
          op: '',
          sub: true,
          label: 'Refunded back to us',
          amount,
          status: 'out',
        })),
        ...optional(advance.lossAmount, amount => ({
          op: '',
          sub: true,
          label: 'Written off',
          amount,
          status: 'info',
          note: 'Counted on its own line.',
        })),
      ]
    : [];

  return [
    { kind: 'steps', title: 'How the figure is built', rows: build },
    { kind: 'steps', title: 'Paid or not, it is counted', rows: payment },
    ...(advanceRows.length
      ? [
          {
            kind: 'steps' as const,
            title: 'Vendor advances',
            rows: advanceRows,
          },
        ]
      : []),
    ...listGroup(
      'Taxable value by vendor',
      byVendor(invoices),
      v => ({
        label: v.name,
        amount: v.taxable,
        status: 'in',
        note: `${countLabel(v.count, 'invoice')}${v.freelancer ? ' · freelancer' : ''}${v.freelancer && v.gst ? ` · GST ${inr(v.gst)} counted on its own line` : ''}`,
        alert:
          !v.freelancer && v.gst ? `GST ${inr(v.gst)} left out` : undefined,
      }),
      'vendors'
    ),
  ];
}

function freelancerGstWorking(
  report: IProjectProfitabilityReport
): IProfitabilityWorkingGroup[] {
  const freelancer = vendorInvoices(report).filter(
    i => isFreelancer(i) && i.gstAmount > 0
  );
  return listGroup(
    'By invoice',
    freelancer,
    i => ({
      label: `${i.invoiceNumber} · ${i.vendorName}`,
      amount: i.gstAmount,
      status: 'in',
    }),
    'invoices'
  );
}

function advanceLossWorking(
  report: IProjectProfitabilityReport
): IProfitabilityWorkingGroup[] {
  const advance = report.profitabilitySummary.vendorAdvance;
  return [
    {
      kind: 'steps',
      rows: [
        {
          op: '',
          label: 'Advance paid to vendors by bank',
          amount: advance.paidAmount,
          status: 'info',
        },
        {
          op: '',
          label: 'Written off as loss',
          amount: advance.lossAmount,
          status: 'in',
          note: 'Will not come back or be adjusted.',
        },
      ],
    },
  ];
}

function salaryWorking(
  report: IProjectProfitabilityReport
): IProfitabilityWorkingGroup[] {
  const cost = report.expenseSummary.employeeCost;
  const employees = cost.employeeWiseSummary.filter(e => e.allocatedAmount > 0);
  return [
    {
      kind: 'steps',
      rows: [
        {
          op: '',
          label: `${countLabel(employees.length, 'employee')} on this site`,
          amount: cost.totalEmployeeCost,
          status: 'in',
          note: 'For their days on site, at company cost (gross − LOP + employer PF / ESIC).',
        },
      ],
    },
    ...listGroup(
      'By employee',
      employees,
      e => ({
        label: e.employeeCode
          ? `${e.employeeName} (${e.employeeCode})`
          : e.employeeName,
        amount: e.allocatedAmount,
        status: 'in',
        note: `${e.workingDays} days × ${inr(e.perDayCost)}`,
      }),
      'employees'
    ),
  ];
}

function expenseWorking(
  report: IProjectProfitabilityReport
): IProfitabilityWorkingGroup[] {
  const ops = report.expenseSummary.operationalExpense;
  const given = report.profitabilitySummary.costs.expenseGiven;
  const spent = ops.regularExpense.totalRegularExpense;
  const staff = ops.staffWiseSummary.filter(
    s => s.expenseGiven > 0 || s.expenseSpent > 0
  );
  return [
    {
      kind: 'steps',
      rows: [
        {
          op: '',
          label: 'Given to site staff',
          amount: given,
          status: 'in',
          note: 'Settlement payments by cash / bank / UPI. Counted because the money has left the company.',
        },
        {
          op: '',
          label: 'Spent on approved expenses',
          amount: spent,
          status: 'info',
          note: 'Where it went — by category below.',
        },
        balanceRow(given - spent),
      ],
    },
    ...listGroup(
      'Given, by employee',
      staff,
      s => ({
        label: staffName(s),
        amount: s.expenseGiven,
        status: 'in',
        note: `spent ${inr(s.expenseSpent)}${balanceNote(s.expenseGiven - s.expenseSpent)}`,
      }),
      'employees'
    ),
    ...listGroup(
      'Spent, by category',
      ops.regularExpense.categoryWiseSummary,
      c => ({ label: c.categoryName, amount: c.amount, status: 'info' }),
      'categories'
    ),
  ];
}

function fuelWorking(
  report: IProjectProfitabilityReport
): IProfitabilityWorkingGroup[] {
  const ops = report.expenseSummary.operationalExpense;
  const given = report.profitabilitySummary.costs.fuelGiven;
  const spent = ops.fuelExpense.totalFuelExpense;
  const staff = ops.staffWiseSummary.filter(
    s => s.fuelGiven > 0 || s.fuelSpent > 0
  );
  return [
    {
      kind: 'steps',
      rows: [
        {
          op: '',
          label: 'Given for fuel',
          amount: given,
          status: 'in',
          note: 'Fuel credits to site staff plus fills on the company petro card.',
        },
        {
          op: '',
          label: 'Fuel filled (approved)',
          amount: spent,
          status: 'info',
        },
        balanceRow(given - spent),
      ],
    },
    ...listGroup(
      'Given, by employee',
      staff,
      s => ({
        label: staffName(s),
        amount: s.fuelGiven,
        status: 'in',
        note: `filled ${inr(s.fuelSpent)}${balanceNote(s.fuelGiven - s.fuelSpent)}`,
      }),
      'employees'
    ),
  ];
}

// ── Sales GST and net ───────────────────────────────────────────────────────

function salesGstWorking(
  report: IProjectProfitabilityReport
): IProfitabilityWorkingGroup[] {
  const invoices = salesInvoices(report);
  const profit = report.profitabilitySummary;
  const unpaid = invoices.filter(i => i.settledAmount <= EPSILON);
  const partPaid = invoices.filter(
    i => i.settledAmount > EPSILON && i.outstandingAmount > EPSILON
  );
  const fullPaid = invoices.filter(
    i => i.settledAmount > EPSILON && i.outstandingAmount <= EPSILON
  );
  return [
    {
      kind: 'steps',
      title: 'Counted for every invoice raised',
      rows: [
        {
          op: '',
          label: `GST on ${countLabel(invoices.length, 'sales invoice')}`,
          amount: profit.salesGst,
          status: 'in',
          note: 'Owed to the government from the invoice date, paid by the contractor or not.',
        },
        ...optional(sum(fullPaid, 'gstAmount'), amount => ({
          op: '',
          sub: true,
          label: `On ${countLabel(fullPaid.length, 'invoice')} paid in full`,
          amount,
          status: 'in',
        })),
        ...optional(sum(partPaid, 'gstAmount'), amount => ({
          op: '',
          sub: true,
          label: `On ${countLabel(partPaid.length, 'part-paid invoice')}`,
          amount,
          status: 'in',
        })),
        ...optional(sum(unpaid, 'gstAmount'), amount => ({
          op: '',
          sub: true,
          label: `On ${countLabel(unpaid.length, 'unpaid invoice')}`,
          amount,
          status: 'in',
          note: `${invoiceNumbers(unpaid)} — we owe it though the contractor has not paid.`,
        })),
      ],
    },
    {
      kind: 'steps',
      title: 'For reference: the GST return',
      rows: [
        {
          op: '',
          label: 'GST on sales invoices',
          amount: profit.gst.salesGst,
          status: 'info',
        },
        {
          op: '−',
          label: 'GST credit on vendor invoices',
          amount: profit.gst.inputGstCredit,
          status: 'info',
          note: 'Already left out of purchases above, so not taken off again.',
        },
        {
          op: '=',
          label: 'GST to deposit',
          amount: profit.gst.gstPayable,
          status: 'info',
        },
      ],
    },
  ];
}

function netWorking(
  report: IProjectProfitabilityReport
): IProfitabilityWorkingGroup[] {
  const profit = report.profitabilitySummary;
  const { salesTaxable, profit: onInvoices } = profit.invoiceProfit;
  const toReceive =
    report.paymentSummary.salesPaymentSummary.outstandingReceivableAmount;
  // Whatever else moves the cash position: receipts or advances not tied to an invoice.
  const gap = round2(profit.netProfit - (onInvoices - toReceive));
  return [
    {
      kind: 'steps',
      title: 'This statement',
      rows: [
        {
          op: '',
          label: 'Money in',
          amount: profit.moneyIn.total,
          status: 'in',
        },
        {
          op: '−',
          label: 'Costs',
          amount: profit.costs.total,
          status: 'in',
          note: 'Purchases (taxable), salary, staff money, freelancer GST, write-offs.',
        },
        {
          op: '−',
          label: 'GST on sales invoices',
          amount: profit.salesGst,
          status: 'in',
        },
        {
          op: '=',
          label: PROFITABILITY_DUES_LABEL,
          amount: profit.netProfit,
          status: 'in',
        },
      ],
    },
    {
      kind: 'steps',
      title: 'Same result, starting from the invoices',
      rows: [
        {
          op: '',
          label: 'Sales at taxable value',
          amount: salesTaxable,
          status: 'info',
          note: 'Every sales invoice raised, before GST.',
        },
        ...optional(profit.invoiceProfit.contractorAdvanceRetained, amount => ({
          op: '+',
          label: 'Contractor advance retained',
          amount,
          status: 'info',
        })),
        {
          op: '−',
          label: 'Costs',
          amount: profit.costs.total,
          status: 'info',
        },
        {
          op: '=',
          label: 'Profit on invoices',
          amount: onInvoices,
          note: 'The project’s real profit — GST is out on both sides.',
          status: 'info',
        },
        {
          op: '−',
          label: 'Still to receive from the contractor',
          amount: toReceive,
          status: 'info',
          note: 'Moves the position up as it is received.',
        },
        ...optional(gap, amount => ({
          op: amount > 0 ? '+' : '−',
          label:
            amount > 0
              ? 'Other bank receipts'
              : 'Settled without money in the bank',
          amount: Math.abs(amount),
          status: 'info',
        })),
        {
          op: '=',
          label: `${PROFITABILITY_DUES_LABEL} (as above)`,
          amount: profit.netProfit,
          status: 'info',
        },
      ],
    },
    {
      kind: 'steps',
      title: 'Same result, starting from the cash invested',
      rows: cashBridgeRows(report),
    },
  ];
}

/** From the money that has moved to the position after all dues: each due added or taken off. */
function cashBridgeRows(
  report: IProjectProfitabilityReport
): IProfitabilityWorkingRow[] {
  const profit = report.profitabilitySummary;
  const { moneyIn, costs, cash, gst, vendorBank } = profit;
  const row =
    (label: string, note?: string) =>
    (amount: number): IProfitabilityWorkingRow => ({
      op: amount > 0 ? '+' : '−',
      label,
      amount: Math.abs(amount),
      status: 'info',
      note,
    });
  const notCountedYet = round2(
    cash.cashIn -
      moneyIn.bankReceived -
      moneyIn.contractorAdvanceAdjusted -
      moneyIn.contractorAdvanceRetained
  );
  const tdsToDeposit = round2(
    vendorBank.tdsDeducted - cash.cashOut.tdsDeposited
  );
  const salaryUnpaid = round2(costs.employeeCost - cash.cashOut.salaryPaid);
  const known =
    -cash.invested +
    moneyIn.contractorTds -
    notCountedYet -
    profit.salesGst -
    vendorBank.stillToPay -
    tdsToDeposit -
    salaryUnpaid +
    gst.inputGstCredit +
    vendorBank.advanceWithVendors;
  return [
    {
      op: '',
      label: 'Received less paid out so far',
      amount: -cash.invested,
      status: 'info',
      note: 'Cash invested, shown as a minus.',
    },
    ...optional(
      moneyIn.contractorTds,
      row('TDS deducted by the contractor', 'Our credit in Form 26AS.')
    ),
    ...optional(
      gst.inputGstCredit,
      row('GST credit on vendor invoices', 'Comes back against the sales GST.')
    ),
    ...optional(
      vendorBank.advanceWithVendors,
      row(
        'Advance still with vendors',
        'Not a cost until an invoice adjusts it.'
      )
    ),
    ...optional(
      -notCountedYet,
      row(
        'Contractor money not counted yet',
        'Advances not adjusted, and receipts on invoices not approved yet.'
      )
    ),
    ...optional(-profit.salesGst, row('GST on sales invoices')),
    ...optional(-vendorBank.stillToPay, row('Still to pay vendors')),
    ...optional(-tdsToDeposit, row('Vendor TDS still to deposit')),
    ...optional(-salaryUnpaid, row('Salary approved, not paid yet')),
    ...optional(
      round2(profit.netProfit - known),
      row('Other vendor payments', 'Not tied to these invoices or advances.')
    ),
    {
      op: '=',
      label: `${PROFITABILITY_DUES_LABEL} (as above)`,
      amount: profit.netProfit,
      status: 'info',
    },
  ];
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function salesInvoices(report: IProjectProfitabilityReport): TSalesInvoice[] {
  return report.metaSummary.salesSummary.salesInvoiceSummary.invoiceSummary;
}

function vendorInvoices(report: IProjectProfitabilityReport): TVendorInvoice[] {
  return report.metaSummary.purchaseSummary.vendorInvoiceSummary.invoiceSummary;
}

function isFreelancer(invoice: TVendorInvoice): boolean {
  return invoice.vendorType === 'FREELANCER';
}

/** Bank receipts beyond what the invoices show as received (advances, unlinked receipts). */
function otherReceipts(report: IProjectProfitabilityReport): number {
  const pay = report.paymentSummary.salesPaymentSummary;
  const expected =
    pay.totalInvoicedAmount -
    pay.tdsDeductedAmount -
    pay.outstandingReceivableAmount;
  const gap = round2(
    report.profitabilitySummary.moneyIn.bankReceived - expected
  );
  return Math.abs(gap) < 0.01 ? 0 : gap;
}

function byVendor(invoices: TVendorInvoice[]): IProfitabilityVendorTotal[] {
  const map = new Map<string, IProfitabilityVendorTotal>();
  for (const invoice of invoices) {
    const entry = map.get(invoice.vendorName) ?? {
      name: invoice.vendorName,
      taxable: 0,
      gst: 0,
      count: 0,
      freelancer: isFreelancer(invoice),
    };
    entry.taxable += invoice.taxableAmount;
    entry.gst += invoice.gstAmount;
    entry.count += 1;
    map.set(invoice.vendorName, entry);
  }
  return [...map.values()]
    .map(v => ({ ...v, taxable: round2(v.taxable), gst: round2(v.gst) }))
    .sort((a, b) => b.taxable - a.taxable);
}

/** A titled list of items, largest first, with the rest folded into one row. */
function listGroup<T>(
  title: string,
  items: T[],
  toRow: (item: T) => Omit<IProfitabilityWorkingRow, 'op'>,
  restNoun: string
): IProfitabilityWorkingGroup[] {
  if (!items.length) {
    return [];
  }
  const rows: IProfitabilityWorkingRow[] = items
    .map(item => ({ op: '' as const, ...toRow(item) }))
    .sort((a, b) => b.amount - a.amount);
  const shown = rows.slice(0, PROFITABILITY_WORKING_LIST_MAX);
  const rest = rows.slice(PROFITABILITY_WORKING_LIST_MAX);
  if (rest.length) {
    shown.push({
      op: '',
      label: `${rest.length} more ${restNoun}`,
      amount: round2(rest.reduce((total, row) => total + row.amount, 0)),
      status: rest[0].status,
      note: 'See the breakdown below for every entry.',
    });
  }
  return [
    {
      kind: 'list',
      title,
      rows: shown,
    },
  ];
}

/** A row only when the amount is not zero. */
function optional(
  amount: number,
  toRow: (amount: number) => IProfitabilityWorkingRow
): IProfitabilityWorkingRow[] {
  return Math.abs(amount) >= 0.01 ? [toRow(round2(amount))] : [];
}

function balanceRow(balance: number): IProfitabilityWorkingRow {
  return {
    op: '',
    label: balance < 0 ? 'We still owe staff' : 'Still with staff',
    amount: round2(Math.abs(balance)),
    status: 'info',
    note:
      balance < 0
        ? 'Spent more than given — paid when settled.'
        : 'Given but not yet spent or returned.',
  };
}

function balanceNote(balance: number): string {
  if (Math.abs(balance) < 1) {
    return '';
  }
  return balance > 0
    ? ` · ${inr(balance)} still with them`
    : ` · we owe ${inr(-balance)}`;
}

function staffName(row: {
  employeeName: string;
  employeeCode: string | null;
}): string {
  return row.employeeCode
    ? `${row.employeeName} (${row.employeeCode})`
    : row.employeeName;
}

function invoiceNumbers(invoices: { invoiceNumber: string }[]): string {
  const numbers = invoices.map(i => i.invoiceNumber);
  return numbers.length > 4
    ? `${numbers.slice(0, 4).join(', ')} +${numbers.length - 4} more`
    : numbers.join(', ');
}

function sum<T>(rows: T[], key: keyof T): number {
  return round2(rows.reduce((total, row) => total + Number(row[key]), 0));
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function inr(value: number): string {
  return INR_FORMAT.format(value);
}

function countLabel(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

const INR_FORMAT = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
