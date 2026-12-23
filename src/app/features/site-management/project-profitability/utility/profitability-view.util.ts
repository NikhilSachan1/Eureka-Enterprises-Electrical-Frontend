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
  advance: '#14b8a6',
  employee: '#0ea5e9',
  fuel: '#f59e0b',
  expense: '#ec4899',
  profit: '#16a34a',
  loss: '#dc2626',
};

/**
 * Turns the API report into what the page shows: a P&L statement where every line says how it was
 * worked out, the cost split of revenue, the GST position, and the money still to receive / pay.
 * Revenue and vendor cost are bank money (received / paid), each invoice's GST taken off first.
 */
export function buildProfitabilityView(
  report: IProjectProfitabilityReport
): IProfitabilityView {
  const profit = report.profitabilitySummary;
  const cost = profit.projectCost;
  const bank = profit.bankSummary;
  const ops = report.expenseSummary.operationalExpense;
  // Expense and fuel count as money given to site staff, not as money spent.
  const fuel = cost.fuelCost;
  const otherExpense = cost.expenseCost;
  const isLoss = profit.netProfit < 0;
  const hasAdvance = cost.vendorAdvanceCost !== 0 || bank.advancePaidAmount > 0;

  const refundHint = bank.refundReceivedAmount
    ? ` Less ${INR_FORMAT.format(bank.refundReceivedAmount)} refunded back to our bank.`
    : '';

  const statement: IProfitabilityStatementLine[] = [
    {
      key: 'revenue',
      kind: 'revenue',
      label: 'Revenue',
      icon: 'pi pi-file-export',
      tone: 'revenue',
      hint: `Money received in bank from the contractor on ${countLabel(bank.receiptCount, 'receipt')}, each invoice’s whole GST taken off first. TDS never reaches the bank, so it is not in here.`,
      amount: profit.revenue,
      detail: { type: 'sales-invoices', title: 'Sales invoices' },
    },
    {
      key: 'vendor',
      kind: 'cost',
      label: 'Vendor payments',
      icon: 'pi pi-file-import',
      tone: 'vendor',
      hint: 'Money paid to vendors against their invoices — by bank or by adjusting an advance — with each invoice’s whole GST taken off first (it comes back as input credit). Freelancer payments count in full, as their GST gives no credit.',
      amount: cost.vendorInvoiceCost,
      share: share(cost.vendorInvoiceCost, profit.revenue),
      detail: { type: 'vendor-invoices', title: 'Vendor invoices' },
    },
    ...(hasAdvance
      ? [
          {
            key: 'advance',
            kind: 'cost' as const,
            label: 'Vendor advance',
            icon: 'pi pi-wallet',
            tone: 'advance' as const,
            hint: `Advance paid to vendors by bank and not yet adjusted against any invoice, counted in full (an advance has no GST split). Once adjusted, it moves to that invoice under vendor payments.${refundHint}`,
            amount: cost.vendorAdvanceCost,
            share: share(cost.vendorAdvanceCost, profit.revenue),
          },
        ]
      : []),
    {
      key: 'gross',
      kind: 'subtotal',
      label: 'Gross profit',
      icon: 'pi pi-chart-bar',
      tone: profit.grossProfit < 0 ? 'loss' : 'profit',
      hint: hasAdvance
        ? 'Revenue − vendor payments − vendor advance. What the work itself earns before site running costs.'
        : 'Revenue − vendor payments. What the work itself earns before site running costs.',
      amount: profit.grossProfit,
      margin: profit.grossMarginPercentage,
    },
    {
      key: 'employee',
      kind: 'cost',
      label: 'Employee cost',
      icon: 'pi pi-users',
      tone: 'employee',
      hint: 'Salary of staff allocated to this site, for the days they were on site, at company cost (gross pay − LOP + employer PF).',
      amount: cost.employeeCost,
      share: share(cost.employeeCost, profit.revenue),
      detail: { type: 'employee-cost', title: 'Employee cost' },
    },
    {
      key: 'fuel',
      kind: 'cost',
      label: 'Fuel',
      icon: 'pi pi-car',
      tone: 'fuel',
      hint: `Money given to site staff for fuel (fuel credits) and fuel filled on the company petro card, while they were allocated here. They filled ${INR_FORMAT.format(ops.fuelExpense.totalFuelExpense)} of fuel.`,
      amount: fuel,
      share: share(fuel, profit.revenue),
      detail: { type: 'fuel-employee', title: 'Fuel expense' },
    },
    {
      key: 'expense',
      kind: 'cost',
      label: 'Site expenses',
      icon: 'pi pi-receipt',
      tone: 'expense',
      hint: `Money given to site staff for expenses (settlement payments by cash / bank / UPI) while they were allocated here. They spent ${INR_FORMAT.format(ops.regularExpense.totalRegularExpense)}${staffBalanceText(otherExpense - ops.regularExpense.totalRegularExpense)}.`,
      amount: otherExpense,
      share: share(otherExpense, profit.revenue),
      detail: { type: 'regular-expense-detail', title: 'Site expenses' },
    },
    {
      key: 'net',
      kind: 'total',
      label: isLoss ? 'Net loss' : 'Net profit',
      icon: isLoss ? 'pi pi-arrow-down-right' : 'pi pi-arrow-up-right',
      tone: isLoss ? 'loss' : 'profit',
      hint: 'Gross profit − employee cost − fuel given − site expense money given.',
      amount: profit.netProfit,
      margin: profit.profitMarginPercentage,
    },
  ];

  return {
    isLoss,
    profit,
    statement,
    costShares: buildCostShares(profit, fuel, otherExpense),
    gst: profit.gstSummary,
    receivable: buildReceivable(report),
    payable: buildPayable(report),
    advanceFlow: buildAdvanceFlow(report),
    staffFlow: buildStaffFlow(report),
    billing: buildBilling(report),
  };
}

function buildCostShares(
  profit: IProfitabilitySummary,
  fuel: number,
  otherExpense: number
): IProfitabilityCostShare[] {
  const cost = profit.projectCost;
  // A loss means costs exceed revenue — the split then spans the costs, and there is no profit slice.
  const base = Math.max(profit.revenue, cost.totalProjectCost);
  const slices: Omit<IProfitabilityCostShare, 'percent'>[] = [
    {
      key: 'vendor',
      label: 'Vendor payments',
      color: PROFITABILITY_TONE_COLORS.vendor,
      amount: cost.vendorInvoiceCost,
    },
    {
      key: 'advance',
      label: 'Vendor advance',
      color: PROFITABILITY_TONE_COLORS.advance,
      amount: cost.vendorAdvanceCost,
    },
    {
      key: 'employee',
      label: 'Employee cost',
      color: PROFITABILITY_TONE_COLORS.employee,
      amount: cost.employeeCost,
    },
    {
      key: 'fuel',
      label: 'Fuel',
      color: PROFITABILITY_TONE_COLORS.fuel,
      amount: fuel,
    },
    {
      key: 'expense',
      label: 'Site expenses',
      color: PROFITABILITY_TONE_COLORS.expense,
      amount: otherExpense,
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
      'Money coming in against sales invoices. Only what is received counts in revenue.',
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
      'Money going out against vendor invoices. Only what is paid counts in cost.',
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
    // Vendor advance has its own card.
    note: null,
  };
}

/**
 * Vendor advance paid by bank and where it stands now: adjusted in invoices, refunded, booked as
 * loss, or still lying with vendors. All of it is already in the P&L as vendor advance.
 */
function buildAdvanceFlow(
  report: IProjectProfitabilityReport
): IProfitabilityCashFlow {
  const advance = report.profitabilitySummary.vendorAdvance;
  const paid = advance.paidAmount;
  const pending = advance.advanceAmount;
  return {
    side: 'advance',
    tone: 'advance',
    icon: 'pi pi-wallet',
    title: 'Vendor advance',
    subtitle:
      'Advance paid to vendors by bank, and where it stands now. The adjusted part counts on its invoice, the rest as vendor advance.',
    settled: Math.max(paid - pending, 0),
    settledLabel: 'closed',
    steps: [
      {
        label: 'Paid by bank',
        hint: 'Advance transferred to vendors on this site (up to each advance amount).',
        amount: paid,
      },
      {
        label: 'Adjusted in vendor invoices',
        hint: 'Set off against approved vendor invoices — counted on those invoices under vendor payments, GST taken off first.',
        amount: advance.adjustedAmount,
        sign: 'minus',
      },
      {
        label: 'Refunded by vendors',
        hint: 'Paid back to our bank — taken off vendor advance in the P&L.',
        amount: advance.refundedAmount,
        sign: 'minus',
      },
      {
        label: 'Booked as loss',
        hint: 'Will not come back — counted in full under vendor advance.',
        amount: advance.lossAmount,
        sign: 'minus',
      },
    ],
    outstandingLabel: 'Still with vendors',
    outstanding: pending,
    progress: share(paid - pending, paid),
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
  const cost = report.profitabilitySummary.projectCost;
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
        amount: cost.expenseCost,
      },
      {
        label: 'Given for fuel',
        hint: 'Fuel credits, plus fuel filled on the company petro card.',
        amount: cost.fuelCost,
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
