import {
  IProfitabilityBillingLine,
  IProfitabilityCashFlow,
  IProfitabilityCashPosition,
  IProfitabilityCashStep,
  IProfitabilityCostShare,
  IProfitabilityDuesPosition,
  IProfitabilityStatementLine,
  IProfitabilitySummary,
  IProfitabilityVendorBank,
  IProfitabilityView,
  IProjectProfitabilityReport,
  TProfitabilityTone,
} from '../types/project-profitability.interface';
import { PROFITABILITY_DUES_LABEL } from '../constants/profitability-working.constants';
import {
  buildStatementSplits,
  buildStatementWorking,
} from './profitability-working.util';

/** One colour per figure, the same in the statement, the charts and the breakdown tabs. */
export const PROFITABILITY_TONE_COLORS: Record<TProfitabilityTone, string> = {
  revenue: '#16a34a',
  vendor: '#6366f1',
  govt: '#8b5cf6',
  employee: '#0ea5e9',
  fuel: '#f59e0b',
  expense: '#ec4899',
  profit: '#16a34a',
  loss: '#dc2626',
  tied: '#d97706',
};

/**
 * Turns the API report into what the page shows. One formula, line by line:
 *   money in (bank received + contractor TDS) − purchases at taxable value − salary
 *   − given to staff − GST on sales invoices = position after all dues.
 * Cash invested is separate: only the money that has actually gone out and come in.
 */
export function buildProfitabilityView(
  report: IProjectProfitabilityReport
): IProfitabilityView {
  const profit = report.profitabilitySummary;
  const { moneyIn, costs } = profit;
  const ops = report.expenseSummary.operationalExpense;
  const isLoss = profit.invoiceProfit.profit < 0;
  const cash = buildCashPosition(report);
  const dues = buildDuesPosition(report);
  const ofIn = (amount: number): number => share(amount, moneyIn.total);

  const statement: IProfitabilityStatementLine[] = [
    {
      key: 'received',
      kind: 'revenue',
      op: '+',
      label: 'Received in bank',
      icon: 'pi pi-arrow-down-left',
      tone: 'revenue',
      hint: `Money the contractor paid into our bank against invoices on ${countLabel(profit.receiptCount, 'receipt')}, GST included. Advance receipts count only once adjusted or retained.`,
      amount: moneyIn.bankReceived,
      detail: { type: 'sales-invoices', title: 'Sales invoices' },
    },
    {
      key: 'contractor-tds',
      kind: 'revenue',
      op: '+',
      label: 'TDS deducted by contractor',
      icon: 'pi pi-id-card',
      tone: 'revenue',
      hint: 'Kept back from our invoices and deposited in our name — we get it as credit in Form 26AS.',
      amount: moneyIn.contractorTds,
    },
    // Contractor advance counts as money in only once an invoice adjusts it, or it is retained.
    ...optionalLine(moneyIn.contractorAdvanceAdjusted, {
      key: 'contractor-advance-adjusted',
      kind: 'revenue',
      op: '+',
      label: 'Contractor advance adjusted',
      icon: 'pi pi-wallet',
      tone: 'revenue',
      hint: 'Advance the contractor paid earlier, now adjusted against our invoices.',
      amount: moneyIn.contractorAdvanceAdjusted,
    }),
    ...optionalLine(moneyIn.contractorAdvanceRetained, {
      key: 'contractor-advance-retained',
      kind: 'revenue',
      op: '+',
      label: 'Contractor advance retained',
      icon: 'pi pi-lock',
      tone: 'revenue',
      hint: 'Advance balance we kept instead of paying it back (approved).',
      amount: moneyIn.contractorAdvanceRetained,
    }),
    {
      key: 'in',
      kind: 'subtotal',
      op: '=',
      label: 'Money in',
      icon: 'pi pi-wallet',
      tone: 'revenue',
      hint: 'Everything that came to us for this project.',
      amount: moneyIn.total,
    },
    {
      key: 'purchase',
      kind: 'cost',
      op: '−',
      label: 'Purchases (taxable value)',
      icon: 'pi pi-shopping-cart',
      tone: 'vendor',
      hint: `${countLabel(profit.purchaseInvoiceCount, 'vendor invoice')} before GST, paid or not. Vendor GST is left out: it comes back as credit against our sales GST.`,
      amount: costs.purchaseTaxable,
      share: ofIn(costs.purchaseTaxable),
      detail: { type: 'vendor-invoices', title: 'Vendor invoices' },
    },
    ...optionalLine(costs.nonCreditableGst, {
      key: 'freelancer-gst',
      kind: 'cost',
      op: '−',
      label: 'GST with no credit',
      icon: 'pi pi-percentage',
      tone: 'vendor',
      hint: 'GST on freelancer invoices. It does not come back as credit, so it is a cost.',
      amount: costs.nonCreditableGst,
      share: ofIn(costs.nonCreditableGst),
    }),
    ...optionalLine(costs.advanceLoss, {
      key: 'advance-loss',
      kind: 'cost',
      op: '−',
      label: 'Advance written off',
      icon: 'pi pi-times-circle',
      tone: 'vendor',
      hint: 'Vendor advance that will not come back or be adjusted.',
      amount: costs.advanceLoss,
      share: ofIn(costs.advanceLoss),
    }),
    {
      key: 'employee',
      kind: 'cost',
      op: '−',
      label: 'Salary',
      icon: 'pi pi-users',
      tone: 'employee',
      hint: 'Salary of staff allocated here, for their days on site, at company cost (gross − LOP + employer PF / ESIC).',
      amount: costs.employeeCost,
      share: ofIn(costs.employeeCost),
      detail: { type: 'employee-cost', title: 'Employee cost' },
    },
    {
      key: 'expense',
      kind: 'cost',
      op: '−',
      label: 'Reimbursements to staff',
      icon: 'pi pi-receipt',
      tone: 'expense',
      hint: `Paid to site staff for expenses (cash / bank / UPI). They spent ${INR_FORMAT.format(ops.regularExpense.totalRegularExpense)}${staffBalanceText(costs.expenseGiven - ops.regularExpense.totalRegularExpense)}.`,
      amount: costs.expenseGiven,
      share: ofIn(costs.expenseGiven),
      detail: { type: 'regular-expense-detail', title: 'Site expenses' },
    },
    {
      key: 'fuel',
      kind: 'cost',
      op: '−',
      label: 'Given to staff for fuel',
      icon: 'pi pi-car',
      tone: 'fuel',
      hint: `Fuel credits to site staff plus fuel filled on the company petro card. They filled ${INR_FORMAT.format(ops.fuelExpense.totalFuelExpense)} of fuel.`,
      amount: costs.fuelGiven,
      share: ofIn(costs.fuelGiven),
      detail: { type: 'fuel-employee', title: 'Fuel expense' },
    },
    {
      key: 'gst',
      kind: 'cost',
      op: '−',
      label: 'GST on sales invoices',
      icon: 'pi pi-building-columns',
      tone: 'govt',
      hint: `Full GST on ${countLabel(profit.salesInvoiceCount, 'sales invoice')}. Owed to the government from the day an invoice is raised, paid by the contractor or not.`,
      amount: profit.salesGst,
      share: ofIn(profit.salesGst),
    },
    {
      key: 'net',
      kind: 'total',
      op: '=',
      label: PROFITABILITY_DUES_LABEL,
      icon: 'pi pi-wallet',
      tone: dues.tone,
      hint: 'Money in − purchases (taxable value) − salary − reimbursements − fuel − sales GST.',
      amount: profit.netProfit,
    },
  ];

  const working = buildStatementWorking(report);
  const splits = buildStatementSplits(report);
  return {
    isLoss,
    cash,
    dues,
    profit,
    statement: statement.map(line => ({
      ...line,
      working: working[line.key],
      split: splits[line.key],
    })),
    costShares: buildCostShares(profit),
    gst: profit.gst,
    vendorBank: buildVendorBank(profit),
    receivable: buildReceivable(report),
    payable: buildPayable(report),
    staffFlow: buildStaffFlow(report),
    billing: buildBilling(report),
  };
}

/** A statement line shown only when it has an amount. */
function optionalLine(
  amount: number,
  line: IProfitabilityStatementLine
): IProfitabilityStatementLine[] {
  return amount ? [line] : [];
}

/** Our money in the project today: what went out less what came in, dues left out. */
function buildCashPosition(
  report: IProjectProfitabilityReport
): IProfitabilityCashPosition {
  const { cashIn, cashOut, invested } = report.profitabilitySummary.cash;
  const isInvested = invested >= 0;
  const steps: IProfitabilityCashStep[] = [
    {
      label: 'Paid to vendors',
      hint: 'By bank, GST and advances included, less refunds.',
      amount: cashOut.vendors,
    },
    {
      label: 'Vendor TDS deposited',
      hint: 'Paid to the government by challan.',
      amount: cashOut.tdsDeposited,
    },
    {
      label: 'Salary paid',
      hint: 'For days on this site, at company cost. Approved but unpaid salary is left out.',
      amount: cashOut.salaryPaid,
    },
    {
      label: 'Given to staff for expenses',
      amount: cashOut.expenseGiven,
    },
    {
      label: 'Given to staff for fuel',
      amount: cashOut.fuelGiven,
    },
    {
      label: 'Received from contractor',
      hint: 'In bank, advances included, less what we gave back.',
      amount: cashIn,
      sign: 'minus',
    },
  ];
  return {
    label: isInvested ? 'Cash invested' : 'Cash surplus',
    amount: Math.abs(invested),
    tone: isInvested ? 'tied' : 'profit',
    hint: isInvested
      ? 'Our money in the project today: paid out less received.'
      : 'More has come in than gone out so far. Dues are still to be paid from it.',
    steps,
  };
}

/** Where the project stands once every bill, TDS and GST due is settled. */
function buildDuesPosition(
  report: IProjectProfitabilityReport
): IProfitabilityDuesPosition {
  const { netProfit, invoiceProfit, salesInvoiceCount } =
    report.profitabilitySummary;
  const isBilled = salesInvoiceCount > 0;
  const toReceive =
    report.paymentSummary.salesPaymentSummary.outstandingReceivableAmount;
  const isShort = netProfit < 0;
  const pending = `${INR_FORMAT.format(toReceive)} is still to come from the contractor.`;
  const hint = (): string => {
    if (!isShort) {
      return toReceive > 0
        ? `Left with us after every bill, TDS and GST due. ${pending}`
        : 'Left with us after every bill, TDS and GST due.';
    }
    if (!isBilled) {
      return 'Nothing is billed to the contractor yet, so only costs show.';
    }
    if (invoiceProfit.profit < 0) {
      return toReceive > 0
        ? `${pending} Costs are still more than the sales billed so far.`
        : 'Nothing billed is left to receive, so this is a loss on what is billed so far.';
    }
    return toReceive > 0
      ? `Not a loss: ${pending}`
      : 'Every bill, TDS and GST due counted, paid or not.';
  };
  return {
    amount: netProfit,
    tone: isShort
      ? isBilled && invoiceProfit.profit < 0
        ? 'loss'
        : 'tied'
      : 'profit',
    hint: hint(),
  };
}

/** Where the revenue went. On a loss the split spans the costs, with no profit slice. */
function buildCostShares(
  profit: IProfitabilitySummary
): IProfitabilityCostShare[] {
  const { costs } = profit;
  const base = Math.max(profit.invoiceProfit.revenue, costs.total);
  const slices: Omit<IProfitabilityCostShare, 'percent'>[] = [
    {
      key: 'vendor',
      label: 'Purchases',
      color: PROFITABILITY_TONE_COLORS.vendor,
      amount:
        costs.purchaseTaxable + costs.nonCreditableGst + costs.advanceLoss,
    },
    {
      key: 'employee',
      label: 'Salary',
      color: PROFITABILITY_TONE_COLORS.employee,
      amount: costs.employeeCost,
    },
    {
      key: 'expense',
      label: 'Reimbursements',
      color: PROFITABILITY_TONE_COLORS.expense,
      amount: costs.expenseGiven,
    },
    {
      key: 'fuel',
      label: 'Staff fuel',
      color: PROFITABILITY_TONE_COLORS.fuel,
      amount: costs.fuelGiven,
    },
    {
      key: 'profit',
      label: 'Profit',
      color: PROFITABILITY_TONE_COLORS.profit,
      amount: Math.max(profit.invoiceProfit.profit, 0),
    },
  ];

  return slices
    .filter(slice => slice.amount > 0)
    .map(slice => ({
      ...slice,
      percent: base > 0 ? (slice.amount / base) * 100 : 0,
    }));
}

/**
 * Why purchases in the P&L differ from what left the bank:
 * invoiced − TDS − still to pay + advance with vendors + advance written off = paid by bank.
 */
function buildVendorBank(
  profit: IProfitabilitySummary
): IProfitabilityVendorBank {
  const vb = profit.vendorBank;
  const steps = [
    {
      label: 'Vendor invoices',
      hint: 'Taxable value + GST.',
      amount: vb.invoiced,
    },
    {
      label: 'TDS we deducted',
      hint: 'We deposit it with the government, not with the vendor.',
      amount: vb.tdsDeducted,
      sign: 'minus' as const,
    },
    {
      label: 'Still to pay',
      hint: 'Unpaid bills and GST held until it shows in the GST summary. Already in the P&L.',
      amount: vb.stillToPay,
      sign: 'minus' as const,
    },
    {
      label: 'Advance with vendors',
      hint: 'Paid ahead, no invoice adjusted yet. Not a cost until it is.',
      amount: vb.advanceWithVendors,
    },
    ...(vb.advanceLoss
      ? [{ label: 'Advance written off', amount: vb.advanceLoss }]
      : []),
  ];
  const expected =
    vb.invoiced -
    vb.tdsDeducted -
    vb.stillToPay +
    vb.advanceWithVendors +
    vb.advanceLoss;
  return {
    steps,
    paidByBank: vb.paidByBank,
    paymentCount: vb.paymentCount,
    gap: Math.round((vb.paidByBank - expected) * 100) / 100,
  };
}

function buildReceivable(
  report: IProjectProfitabilityReport
): IProfitabilityCashFlow {
  const pay = report.paymentSummary.salesPaymentSummary;
  const settled = pay.totalPaymentReceived + pay.advanceAdjustedAmount;
  return {
    side: 'in',
    tone: 'revenue',
    icon: 'pi pi-arrow-down-left',
    title: 'To receive from contractor',
    subtitle:
      'Money coming in against sales invoices. What is received counts in money in.',
    settled,
    settledLabel: 'received',
    steps: [
      {
        label: 'Invoiced to contractor',
        hint: 'Sales invoice totals, GST included.',
        amount: pay.totalInvoicedAmount,
      },
      {
        label: 'TDS deducted by contractor',
        hint: 'The contractor deposits this with the government. It shows in Form 26AS, not in the bank.',
        amount: pay.tdsDeductedAmount,
        sign: 'minus',
      },
      {
        label: 'Expected in bank',
        amount: pay.netReceivableAmount,
        sign: 'equals',
      },
      {
        label: 'Received so far',
        hint: 'Bank receipts against these invoices, including held GST received later.',
        amount: pay.totalPaymentReceived,
        sign: 'minus',
      },
      ...(pay.advanceAdjustedAmount
        ? [
            {
              label: 'Advance adjusted',
              amount: pay.advanceAdjustedAmount,
              sign: 'minus' as const,
            },
          ]
        : []),
    ],
    outstandingLabel: 'Still to receive',
    outstanding: pay.outstandingReceivableAmount,
    progress: share(settled, pay.netReceivableAmount),
    note: null,
  };
}

function buildPayable(
  report: IProjectProfitabilityReport
): IProfitabilityCashFlow {
  const pay = report.paymentSummary.purchasePaymentSummary;
  const settled = pay.totalPaymentPaid + pay.advanceAdjustedAmount;
  return {
    side: 'out',
    tone: 'vendor',
    icon: 'pi pi-arrow-up-right',
    title: 'To pay vendors',
    subtitle:
      'Money going out against vendor invoices. Purchases count in the P&L at taxable value.',
    settled,
    settledLabel: 'paid',
    steps: [
      {
        label: 'Vendor invoiced',
        hint: 'Vendor invoice totals, GST included.',
        amount: pay.totalVendorInvoiceAmount,
      },
      {
        label: 'TDS deducted by us',
        hint: 'We deposit this with the government by challan. It is not paid to the vendor.',
        amount: pay.tdsDeductedAmount,
        sign: 'minus',
      },
      {
        label: 'Due to vendors',
        amount: pay.netPayableAmount,
        sign: 'equals',
      },
      {
        label: 'Paid so far',
        hint: 'Bank transfers against these invoices, including held GST released later.',
        amount: pay.totalPaymentPaid,
        sign: 'minus',
      },
      ...(pay.advanceAdjustedAmount
        ? [
            {
              label: 'Advance adjusted',
              amount: pay.advanceAdjustedAmount,
              sign: 'minus' as const,
            },
          ]
        : []),
    ],
    outstandingLabel: 'Still to pay',
    outstanding: pay.outstandingPayableAmount,
    progress: share(settled, pay.netPayableAmount),
    note: null,
  };
}

/**
 * Money given to site staff for expenses and fuel (this is what counts in the P&L), what they
 * spent of it, and what is still with them.
 */
function buildStaffFlow(
  report: IProjectProfitabilityReport
): IProfitabilityCashFlow {
  const ops = report.expenseSummary.operationalExpense;
  const { costs } = report.profitabilitySummary;
  const given = ops.totalGiven;
  const spent = ops.totalSpent;
  const balance = ops.balanceWithStaff;
  return {
    side: 'staff',
    tone: 'expense',
    icon: 'pi pi-users',
    title: 'Money given to site staff',
    subtitle:
      'For site expenses and fuel. What we gave counts in the P&L; what they spent shows where it went.',
    settled: Math.min(spent, given),
    settledLabel: 'spent',
    steps: [
      {
        label: 'Given for expenses',
        hint: 'Settlement payments to staff by cash / bank / UPI.',
        amount: costs.expenseGiven,
      },
      {
        label: 'Given for fuel',
        hint: 'Fuel credits, plus fuel filled on the company petro card.',
        amount: costs.fuelGiven,
      },
      {
        label: 'Total given (in P&L)',
        amount: given,
        sign: 'equals',
      },
      {
        label: 'Spent on expenses',
        hint: 'Approved expenses, by category in the breakdown below.',
        amount: ops.regularExpense.totalRegularExpense,
        sign: 'minus',
      },
      {
        label: 'Spent on fuel',
        hint: 'Approved fuel fills.',
        amount: ops.fuelExpense.totalFuelExpense,
        sign: 'minus',
      },
    ],
    outstandingLabel: balance < 0 ? 'Still to give staff' : 'Still with staff',
    outstanding: Math.abs(balance),
    progress: share(spent, given),
    note: null,
  };
}

/** " — ₹2,54,000 is still with them" / " — we still owe them ₹10,000". */
function staffBalanceText(balance: number): string {
  if (Math.abs(balance) < 1) {
    return '';
  }
  return balance > 0
    ? `; ${INR_FORMAT.format(balance)} is still with them`
    : `; we still owe them ${INR_FORMAT.format(-balance)}`;
}

function buildBilling(
  report: IProjectProfitabilityReport
): IProfitabilityBillingLine[] {
  const sales = report.metaSummary.salesSummary;
  const purchase = report.metaSummary.purchaseSummary;
  return [
    {
      key: 'sales',
      label: 'Contractor billing',
      poLabel: countLabel(sales.totalSalesPOCount, 'sales PO'),
      poValue: sales.totalSalesPOValue,
      invoiced: sales.totalSalesInvoicedAmount,
      remainingLabel: 'Not billed yet',
      remaining: sales.salesUnbilledAmount,
      percent: Math.min(sales.billingCompletionPercentage, 100),
    },
    {
      key: 'purchase',
      label: 'Vendor billing',
      poLabel: countLabel(purchase.totalPurchasePOCount, 'purchase PO'),
      poValue: purchase.totalPurchasePOValue,
      invoiced: purchase.totalVendorInvoicedAmount,
      remainingLabel: 'Not invoiced by vendors yet',
      remaining: purchase.pendingVendorBillingAmount,
      percent: Math.min(purchase.purchaseBillingCompletionPercentage, 100),
    },
  ];
}

function share(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 1000) / 10 : 0;
}

const INR_FORMAT = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

function countLabel(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}
