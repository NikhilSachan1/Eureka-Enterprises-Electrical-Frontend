import {
  IProfitabilityBillingLine,
  IProfitabilityCashFlow,
  IProfitabilityAdvance,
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
 */
export function buildProfitabilityView(
  report: IProjectProfitabilityReport,
  withAdvance = false
): IProfitabilityView {
  const advance = readAdvance(report);
  const includesAdvance = withAdvance && advance.amount > 0;
  const profit = effectiveSummary(report, includesAdvance);
  const cost = profit.projectCost;
  const ops = report.expenseSummary.operationalExpense;
  const sales = report.metaSummary.salesSummary;
  const purchase = report.metaSummary.purchaseSummary;
  const fuel = ops.fuelExpense.totalFuelExpense;
  const otherExpense = ops.regularExpense.totalRegularExpense;
  const isLoss = profit.netProfit < 0;

  const vendorHint = purchase.nonCreditableGstAmount
    ? 'Value of work on vendor invoices, GST excluded. Includes GST on freelancer invoices, which gives no input credit.'
    : 'Value of work on vendor invoices, GST excluded (GST comes back as input credit).';

  const { advanceLoss } = report.profitabilitySummary.projectCost;
  const advanceLossHint = advanceLoss
    ? ` Includes ${INR_FORMAT.format(advanceLoss)} of vendor advance booked as loss (not coming back).`
    : '';

  const statement: IProfitabilityStatementLine[] = [
    {
      key: 'revenue',
      kind: 'revenue',
      label: 'Revenue',
      icon: 'pi pi-file-export',
      tone: 'revenue',
      hint: `Value of work billed to the contractor on ${countLabel(sales.totalSalesInvoiceCount, 'approved sales invoice')}, GST excluded.`,
      amount: profit.revenue,
      detail: { type: 'sales-invoices', title: 'Sales invoices' },
    },
    {
      key: 'vendor',
      kind: 'cost',
      label: 'Vendor cost',
      icon: 'pi pi-file-import',
      tone: 'vendor',
      hint: `${vendorHint} ${countLabel(purchase.totalVendorInvoiceCount, 'approved invoice')}.${advanceLossHint}`,
      amount: cost.vendorCost,
      share: share(cost.vendorCost, profit.revenue),
      detail: { type: 'vendor-invoices', title: 'Vendor invoices' },
    },
    ...(includesAdvance
      ? [
          {
            key: 'advance',
            kind: 'cost' as const,
            label: 'Vendor advance',
            icon: 'pi pi-wallet',
            tone: 'advance' as const,
            hint: `Paid to vendors by bank on ${countLabel(advance.count, 'advance')}, not yet adjusted against any invoice. Full amount, as an advance has no GST split.`,
            amount: advance.amount,
            share: share(advance.amount, profit.revenue),
          },
        ]
      : []),
    {
      key: 'gross',
      kind: 'subtotal',
      label: 'Gross profit',
      icon: 'pi pi-chart-bar',
      tone: profit.grossProfit < 0 ? 'loss' : 'profit',
      hint: includesAdvance
        ? 'Revenue − vendor cost − vendor advance. What the work itself earns before site running costs.'
        : 'Revenue − vendor cost. What the work itself earns before site running costs.',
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
      hint: 'Approved fuel filled by site staff while allocated to this site.',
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
      hint: 'Approved expenses tagged to this site or claimed by its staff while allocated here.',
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
      hint: 'Gross profit − employee cost − fuel − site expenses.',
      amount: profit.netProfit,
      margin: profit.profitMarginPercentage,
    },
  ];

  return {
    isLoss,
    profit,
    includesAdvance,
    advance,
    statement,
    costShares: buildCostShares(
      profit,
      includesAdvance ? advance.amount : 0,
      fuel,
      otherExpense
    ),
    gst: profit.gstSummary,
    receivable: buildReceivable(report),
    payable: buildPayable(report),
    advanceFlow: buildAdvanceFlow(report),
    billing: buildBilling(report),
  };
}

/** Vendor advance paid by bank and not yet adjusted against an invoice. */
function readAdvance(
  report: IProjectProfitabilityReport
): IProfitabilityAdvance {
  const { withAdvance } = report.profitabilitySummary;
  return {
    amount: withAdvance?.advanceAmount ?? 0,
    count: withAdvance?.advanceCount ?? 0,
  };
}

/**
 * P&L figures for the chosen mode. With advance, vendor cost stays the invoice figure (the advance
 * is its own line) while totals, profit and margins come from the API's with-advance figures.
 */
function effectiveSummary(
  report: IProjectProfitabilityReport,
  includesAdvance: boolean
): IProfitabilitySummary {
  const profit = report.profitabilitySummary;
  const { withAdvance } = profit;
  if (!includesAdvance || !withAdvance) {
    return profit;
  }
  return {
    ...profit,
    projectCost: {
      ...profit.projectCost,
      totalProjectCost: withAdvance.totalProjectCost,
    },
    grossProfit: withAdvance.grossProfit,
    grossMarginPercentage: withAdvance.grossMarginPercentage,
    netProfit: withAdvance.netProfit,
    profitMarginPercentage: withAdvance.profitMarginPercentage,
    expenseRatioPercentage: withAdvance.expenseRatioPercentage,
  };
}

function buildCostShares(
  profit: IProfitabilitySummary,
  advance: number,
  fuel: number,
  otherExpense: number
): IProfitabilityCostShare[] {
  const cost = profit.projectCost;
  // A loss means costs exceed revenue — the split then spans the costs, and there is no profit slice.
  const base = Math.max(profit.revenue, cost.totalProjectCost);
  const slices: Omit<IProfitabilityCostShare, 'percent'>[] = [
    {
      key: 'vendor',
      label: 'Vendor cost',
      color: PROFITABILITY_TONE_COLORS.vendor,
      amount: cost.vendorCost,
    },
    {
      key: 'advance',
      label: 'Vendor advance',
      color: PROFITABILITY_TONE_COLORS.advance,
      amount: advance,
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
    title: 'To receive from contractor',
    subtitle: 'Money coming in against sales invoices',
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
    title: 'To pay vendors',
    subtitle: 'Money going out against vendor invoices',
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
 * loss, or still lying with vendors. The note gives the net result if what is still with vendors
 * were cost today — the more advance lies with vendors, the lower it is.
 */
function buildAdvanceFlow(
  report: IProjectProfitabilityReport
): IProfitabilityCashFlow {
  const { withAdvance, netProfit } = report.profitabilitySummary;
  const paid = withAdvance?.paidAmount ?? 0;
  const pending = withAdvance?.advanceAmount ?? 0;
  const netWithAdvance = withAdvance?.netProfit ?? netProfit;
  return {
    side: 'advance',
    title: 'Vendor advance',
    subtitle: 'Advance paid to vendors by bank, and where it stands now',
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
        hint: 'Set off against approved vendor invoices — already in vendor cost.',
        amount: withAdvance?.adjustedAmount ?? 0,
        sign: 'minus',
      },
      {
        label: 'Refunded by vendors',
        hint: 'Paid back to our bank. Not a cost and not income.',
        amount: withAdvance?.refundedAmount ?? 0,
        sign: 'minus',
      },
      {
        label: 'Booked as loss',
        hint: 'Will not come back — already in vendor cost.',
        amount: withAdvance?.lossAmount ?? 0,
        sign: 'minus',
      },
    ],
    outstandingLabel: 'Still with vendors',
    outstanding: pending,
    progress: share(paid - pending, paid),
    note: {
      amount: netWithAdvance,
      text: `would be the ${netWithAdvance < 0 ? 'net loss' : 'net profit'} if the ${INR_FORMAT.format(pending)} still with vendors were counted as cost today: ${INR_FORMAT.format(netProfit)} (P&L) − ${INR_FORMAT.format(pending)}.`,
    },
  };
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
