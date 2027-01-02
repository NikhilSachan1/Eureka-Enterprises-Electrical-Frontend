import {
  IProfitabilityLedger,
  IProfitabilityLedgerRow,
  IProjectProfitabilityReport,
  TProfitabilityCashEntry,
} from '../types/project-profitability.interface';
import {
  calcLines,
  countLabel,
  inr,
  round2,
} from './profitability-number.util';

/** What is still pending with vendors: unpaid bills, and their TDS we have not deposited. */
export function vendorPending(report: IProjectProfitabilityReport): number {
  const { vendorBank, cash } = report.profitabilitySummary;
  return round2(
    vendorBank.stillToPay + vendorBank.tdsDeducted - cash.cashOut.tdsDeposited
  );
}

export function salaryPending(report: IProjectProfitabilityReport): number {
  const { costs, cash } = report.profitabilitySummary;
  return round2(costs.employeeCost - cash.cashOut.salaryPaid);
}

/** GST still to give: not verified in the register yet. Negative when vendor GST is more. */
export function gstPending(report: IProjectProfitabilityReport): number {
  const { gst, cash } = report.profitabilitySummary;
  return round2(gst.gstPayable - cash.cashOut.gstPaid);
}

/**
 * The project in one table, a row per party:
 *  - bill: what counts in the profit, paid or not;
 *  - bank: what was really received or paid;
 *  - pending: what is still to come or go.
 * The bill column ends in the profit, the bank column in our money in the project.
 */
export function buildLedger(
  report: IProjectProfitabilityReport,
  /** Name of the cash figure on its card, so both say the same. */
  cashLabel: string
): IProfitabilityLedger {
  const rows = [
    contractorRow(report),
    vendorRow(report),
    salaryRow(report),
    staffRow(report),
    gstRow(report),
  ];
  const { costs, cash, invoiceProfit } = report.profitabilitySummary;
  const isLoss = invoiceProfit.profit < 0;
  const isSurplus = cash.invested < 0;
  return {
    rows,
    out: {
      bill: costs.total,
      bank: cash.cashOut.total,
      pending: round2(
        vendorPending(report) +
          salaryPending(report) +
          Math.max(0, gstPending(report))
      ),
    },
    profit: {
      label: isLoss ? 'Loss' : 'Profit',
      amount: invoiceProfit.profit,
      tone: isLoss ? 'loss' : 'profit',
    },
    cash: {
      label: cashLabel,
      amount: Math.abs(cash.invested),
      tone: isSurplus ? 'profit' : 'tied',
    },
  };
}

function contractorRow(
  report: IProjectProfitabilityReport
): IProfitabilityLedgerRow {
  const { invoiceProfit, moneyIn, cash } = report.profitabilitySummary;
  const pay = report.paymentSummary.salesPaymentSummary;
  const sales = report.metaSummary.salesSummary;
  const received = (isAdvance: boolean): number =>
    sumEntries(
      report,
      e =>
        e.kind === 'CONTRACTOR' &&
        e.direction === 'IN' &&
        (e.advanceNumber !== null) === isAdvance
    );
  const givenBack = sumEntries(
    report,
    e => e.kind === 'CONTRACTOR' && e.direction === 'OUT'
  );
  const tdsLeft = round2(moneyIn.contractorTds - cash.tdsCredit);
  return {
    key: 'contractor',
    label: 'Contractor',
    hint: poHint(
      sales.totalSalesPOValue,
      sales.billingCompletionPercentage,
      sales.salesUnbilledAmount,
      'left to bill'
    ),
    icon: 'pi pi-building',
    tone: 'revenue',
    side: 'in',
    bill: {
      amount: invoiceProfit.revenue,
      calc: calcLines(
        ['Our invoices, before GST', invoiceProfit.salesTaxable],
        ['Advance we kept', moneyIn.contractorAdvanceRetained]
      ),
      note: "GST is the government's money, so it is not our income.",
    },
    bank: {
      amount: cash.cashIn,
      calc: calcLines(
        ['Received for invoices', received(false)],
        ['Received as advance', received(true)],
        ['Given back', -givenBack],
        ['Their TDS, verified', cash.tdsCredit]
      ),
    },
    pending: {
      amount: pay.outstandingReceivableAmount,
      calc: calcLines(
        ['Our invoices, with GST', pay.totalInvoicedAmount],
        ['TDS they deducted', -pay.tdsDeductedAmount],
        ['Received for invoices', -pay.totalPaymentReceived],
        ['Advance adjusted', -pay.advanceAdjustedAmount]
      ),
      note: tdsLeft
        ? `${inr(tdsLeft)} of their TDS is not verified in the TDS summary yet.`
        : undefined,
    },
  };
}

function vendorRow(
  report: IProjectProfitabilityReport
): IProfitabilityLedgerRow {
  const { costs, cash, vendorBank } = report.profitabilitySummary;
  const purchase = report.metaSummary.purchaseSummary;
  const paid = (isAdvance: boolean): number =>
    sumEntries(
      report,
      e =>
        e.kind === 'VENDOR' &&
        e.direction === 'OUT' &&
        (e.advanceNumber !== null) === isAdvance
    );
  const refunded = sumEntries(
    report,
    e => e.kind === 'VENDOR' && e.direction === 'IN'
  );
  return {
    key: 'vendor',
    label: 'Vendors',
    hint: poHint(
      purchase.totalPurchasePOValue,
      purchase.purchaseBillingCompletionPercentage,
      purchase.pendingVendorBillingAmount,
      'left to come'
    ),
    icon: 'pi pi-shopping-cart',
    tone: 'vendor',
    side: 'out',
    bill: {
      amount: round2(
        costs.purchaseTaxable + costs.nonCreditableGst + costs.advanceLoss
      ),
      calc: calcLines(
        ['Vendor bills, before GST', costs.purchaseTaxable],
        ['Freelancer GST, no credit', costs.nonCreditableGst],
        ['Advance written off', costs.advanceLoss]
      ),
      note: 'GST on vendor bills comes back to us as credit, so it is not a cost.',
    },
    bank: {
      amount: round2(cash.cashOut.vendors + cash.cashOut.tdsDeposited),
      calc: calcLines(
        ['Paid for bills, with GST', paid(false)],
        ['Paid as advance', paid(true)],
        ['Refunds received', -refunded],
        ['Their TDS deposited', cash.cashOut.tdsDeposited]
      ),
    },
    pending: {
      amount: vendorPending(report),
      calc: calcLines(
        ['Bills not paid yet', vendorBank.stillToPay],
        [
          'Their TDS to deposit',
          vendorBank.tdsDeducted - cash.cashOut.tdsDeposited,
        ]
      ),
    },
  };
}

function salaryRow(
  report: IProjectProfitabilityReport
): IProfitabilityLedgerRow {
  const { costs, cash } = report.profitabilitySummary;
  const staff = report.expenseSummary.employeeCost.employeeWiseSummary;
  const days = staff.reduce((sum, row) => sum + row.workingDays, 0);
  return {
    key: 'salary',
    label: 'Salary',
    hint: staff.length
      ? `${countLabel(staff.length, 'employee')}, ${countLabel(days, 'day')} on this project`
      : 'No salary on this project yet',
    icon: 'pi pi-users',
    tone: 'employee',
    side: 'out',
    bill: {
      amount: costs.employeeCost,
      calc: calcLines(['Salary for days here', costs.employeeCost]),
      note: 'Gross pay plus employer PF / ESIC, from paid and approved payroll.',
    },
    bank: {
      amount: cash.cashOut.salaryPaid,
      calc: calcLines(['Salary paid', cash.cashOut.salaryPaid]),
    },
    pending: {
      amount: salaryPending(report),
      calc: calcLines(
        ['Salary for days here', costs.employeeCost],
        ['Salary paid', -cash.cashOut.salaryPaid]
      ),
    },
  };
}

function staffRow(
  report: IProjectProfitabilityReport
): IProfitabilityLedgerRow {
  const { costs, cash } = report.profitabilitySummary;
  const { totalSpent, balanceWithStaff } =
    report.expenseSummary.operationalExpense;
  const given = round2(costs.expenseGiven + costs.fuelGiven);
  const calc = calcLines(
    ['Given for expenses', costs.expenseGiven],
    ['Given for fuel', costs.fuelGiven]
  );
  return {
    key: 'staff',
    label: 'Site expenses & fuel',
    hint:
      given || totalSpent ? staffHint(balanceWithStaff) : 'Nothing given yet',
    icon: 'pi pi-receipt',
    tone: 'expense',
    side: 'out',
    bill: {
      amount: given,
      calc,
      note: 'Counts when we give the money to staff, not when they spend it.',
    },
    bank: {
      amount: round2(cash.cashOut.expenseGiven + cash.cashOut.fuelGiven),
      calc,
    },
    pending: {
      amount: 0,
      calc: [],
      note: `Staff spent ${inr(totalSpent)} of the ${inr(given)} given. ${staffHint(balanceWithStaff)}.${
        balanceWithStaff < 0 ? ' It counts once we pay them.' : ''
      }`,
    },
  };
}

/** Not income, not a cost: collected for the government, less the GST on vendor bills. */
function gstRow(report: IProjectProfitabilityReport): IProfitabilityLedgerRow {
  const { gst, cash } = report.profitabilitySummary;
  const { gstPaid } = cash.cashOut;
  const left = gstPending(report);
  return {
    key: 'gst',
    label: 'GST',
    hint: gstHint(left, gstPaid),
    icon: 'pi pi-percentage',
    tone: 'govt',
    side: 'out',
    bill: {
      amount: 0,
      calc: [],
      note: 'GST is not our income or our cost, so the profit leaves it out.',
    },
    bank: {
      amount: gstPaid,
      calc: calcLines(
        ['Contractor GST, verified', gst.salesGstVerified],
        ['Vendor GST, verified', -gst.vendorGstVerified]
      ),
      note: 'GST moves when its invoice is verified in the GST summary.',
    },
    pending: {
      amount: Math.max(0, left),
      calc:
        left < 0
          ? []
          : calcLines(
              [
                'Contractor GST, not verified',
                gst.salesGst - gst.salesGstVerified,
              ],
              [
                'Vendor GST, not verified',
                gst.vendorGstVerified - gst.inputGstCredit,
              ]
            ),
      note:
        left < 0
          ? `Vendor GST is more by ${inr(-left)}, so there is nothing to give.`
          : undefined,
    },
  };
}

function gstHint(left: number, paid: number): string {
  if (left > 0) {
    return 'Waiting to be verified in the GST summary';
  }
  if (left < 0) {
    return `Vendor GST is more by ${inr(-left)}`;
  }
  return paid ? 'All verified' : 'No GST to give';
}

function staffHint(balance: number): string {
  if (round2(balance) === 0) {
    return 'All given money is spent';
  }
  return balance > 0
    ? `${inr(balance)} still with staff`
    : `Staff spent ${inr(-balance)} from their own pocket`;
}

/** "60% of PO billed, ₹4,72,000 left to bill" */
function poHint(
  poValue: number,
  billed: number,
  left: number,
  leftLabel: string
): string {
  if (!poValue) {
    return 'No PO yet';
  }
  const done = `${Math.round(Math.min(billed, 100))}% of PO billed`;
  return left > 0 ? `${done}, ${inr(left)} ${leftLabel}` : done;
}

function sumEntries(
  report: IProjectProfitabilityReport,
  keep: (entry: TProfitabilityCashEntry) => boolean
): number {
  return round2(
    report.cashEntries.filter(keep).reduce((sum, e) => sum + e.amount, 0)
  );
}
