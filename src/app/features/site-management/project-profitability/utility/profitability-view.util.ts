import {
  IProfitabilityBillingLine,
  IProfitabilityCashFlow,
  IProfitabilityCostShare,
  IProfitabilityStatementLine,
  IProfitabilitySummary,
  IProfitabilityView,
  IProjectProfitabilityReport,
  TProfitabilityTone,
} from '../types/project-profitability.interface';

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
};

/**
 * Turns the API report into what the page shows. One formula, line by line:
 *   money in (bank received + contractor TDS) − money out (vendors, salary, staff)
 *   − govt dues (GST on sales invoices − vendor GST credit + vendor TDS) = net.
 */
export function buildProfitabilityView(
  report: IProjectProfitabilityReport
): IProfitabilityView {
  const profit = report.profitabilitySummary;
  const { moneyIn, moneyOut: out, govtDues: govt } = profit;
  const ops = report.expenseSummary.operationalExpense;
  const isLoss = profit.netProfit < 0;
  const ofIn = (amount: number): number => share(amount, moneyIn.total);

  const refundText = out.vendorRefunded
    ? ` Less ${INR_FORMAT.format(out.vendorRefunded)} refunded back to us.`
    : '';
  const freelancerText = profit.nonCreditableGst
    ? ` (${INR_FORMAT.format(profit.nonCreditableGst)} GST on freelancer invoices gives no credit.)`
    : '';

  const statement: IProfitabilityStatementLine[] = [
    {
      key: 'received',
      kind: 'revenue',
      op: '+',
      label: 'Received in bank',
      icon: 'pi pi-arrow-down-left',
      tone: 'revenue',
      hint: `Money the contractor paid into our bank on ${countLabel(profit.receiptCount, 'receipt')}, GST included.`,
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
      key: 'vendor',
      kind: 'cost',
      op: '−',
      label: 'Paid to vendors',
      icon: 'pi pi-arrow-up-right',
      tone: 'vendor',
      hint: `By bank on ${countLabel(profit.paymentCount, 'payment')}: invoice payments, GST releases and advances, GST included.${refundText}`,
      amount: out.vendorPaid,
      share: ofIn(out.vendorPaid),
      detail: { type: 'vendor-invoices', title: 'Vendor invoices' },
    },
    {
      key: 'employee',
      kind: 'cost',
      op: '−',
      label: 'Salary',
      icon: 'pi pi-users',
      tone: 'employee',
      hint: 'Salary of staff allocated here, for their days on site, at company cost (gross − LOP + employer PF / ESIC).',
      amount: out.employeeCost,
      share: ofIn(out.employeeCost),
      detail: { type: 'employee-cost', title: 'Employee cost' },
    },
    {
      key: 'expense',
      kind: 'cost',
      op: '−',
      label: 'Given to staff for expenses',
      icon: 'pi pi-receipt',
      tone: 'expense',
      hint: `Paid to site staff for expenses (cash / bank / UPI). They spent ${INR_FORMAT.format(ops.regularExpense.totalRegularExpense)}${staffBalanceText(out.expenseGiven - ops.regularExpense.totalRegularExpense)}.`,
      amount: out.expenseGiven,
      share: ofIn(out.expenseGiven),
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
      amount: out.fuelGiven,
      share: ofIn(out.fuelGiven),
      detail: { type: 'fuel-employee', title: 'Fuel expense' },
    },
    {
      key: 'gst',
      kind: 'cost',
      op: '−',
      label: 'GST to pay government',
      icon: 'pi pi-percentage',
      tone: 'govt',
      hint: `GST on our sales invoices ${INR_FORMAT.format(govt.outputGst)} − GST credit on vendor invoices ${INR_FORMAT.format(govt.inputGstCredit)}. Owed in full from the day an invoice is raised, paid by the contractor or not.${freelancerText}`,
      amount: govt.gstPayable,
      share: ofIn(govt.gstPayable),
    },
    {
      key: 'vendor-tds',
      kind: 'cost',
      op: '−',
      label: 'TDS to deposit',
      icon: 'pi pi-building-columns',
      tone: 'govt',
      hint: 'Deducted from vendor invoices — not paid to the vendor, we deposit it with the government.',
      amount: govt.vendorTds,
      share: ofIn(govt.vendorTds),
    },
    {
      key: 'net',
      kind: 'total',
      op: '=',
      label: isLoss ? 'Net loss' : 'Net profit',
      icon: isLoss ? 'pi pi-arrow-down-right' : 'pi pi-arrow-up-right',
      tone: isLoss ? 'loss' : 'profit',
      hint: 'Money in − paid to vendors − salary − given to staff − GST − TDS.',
      amount: profit.netProfit,
      margin: profit.profitMarginPercentage,
    },
  ];

  return {
    isLoss,
    profit,
    statement,
    costShares: buildCostShares(profit),
    govt,
    receivable: buildReceivable(report),
    payable: buildPayable(report),
    staffFlow: buildStaffFlow(report),
    billing: buildBilling(report),
  };
}

/** Where the money in went. On a loss the split spans what went out, with no profit slice. */
function buildCostShares(
  profit: IProfitabilitySummary
): IProfitabilityCostShare[] {
  const out = profit.moneyOut;
  const govtTotal = Math.max(profit.govtDues.total, 0);
  const base = Math.max(profit.moneyIn.total, out.total + govtTotal);
  const slices: Omit<IProfitabilityCostShare, 'percent'>[] = [
    {
      key: 'vendor',
      label: 'Paid to vendors',
      color: PROFITABILITY_TONE_COLORS.vendor,
      amount: out.vendorPaid,
    },
    {
      key: 'employee',
      label: 'Salary',
      color: PROFITABILITY_TONE_COLORS.employee,
      amount: out.employeeCost,
    },
    {
      key: 'expense',
      label: 'Staff expenses',
      color: PROFITABILITY_TONE_COLORS.expense,
      amount: out.expenseGiven,
    },
    {
      key: 'fuel',
      label: 'Staff fuel',
      color: PROFITABILITY_TONE_COLORS.fuel,
      amount: out.fuelGiven,
    },
    {
      key: 'govt',
      label: 'Govt dues (GST + TDS)',
      color: PROFITABILITY_TONE_COLORS.govt,
      amount: govtTotal,
    },
    {
      key: 'profit',
      label: 'Net profit',
      color: PROFITABILITY_TONE_COLORS.profit,
      amount: Math.max(profit.netProfit, 0),
    },
  ];

  return slices
    .filter(slice => slice.amount > 0)
    .map(slice => ({
      ...slice,
      percent: base > 0 ? (slice.amount / base) * 100 : 0,
    }));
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
      'Money going out against vendor invoices. What is paid counts in money out.',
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
  const out = report.profitabilitySummary.moneyOut;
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
        amount: out.expenseGiven,
      },
      {
        label: 'Given for fuel',
        hint: 'Fuel credits, plus fuel filled on the company petro card.',
        amount: out.fuelGiven,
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
