import {
  IProfitabilityMoneySplit,
  IProfitabilitySplitLine,
  IProjectProfitabilityReport,
} from '../types/project-profitability.interface';
import { salaryPending } from './profitability-ledger.util';
import { round2 } from './profitability-number.util';

/** GST and TDS lines stay at zero too, on the side they belong to. */
interface ISplitEntry extends IProfitabilitySplitLine {
  always?: 'give' | 'come';
}

/**
 * Whose money is left with us when more came in than went out: our profit, what we still have to
 * give out of it, less what is ours but has not reached us yet. Adds up to the cash left.
 */
export function buildMoneySplit(
  report: IProjectProfitabilityReport
): IProfitabilityMoneySplit {
  const profit = report.profitabilitySummary;
  const earned = profit.invoiceProfit.profit;
  const { gst, cash, vendorBank } = profit;
  const toReceive =
    report.paymentSummary.salesPaymentSummary.outstandingReceivableAmount;
  const pending: ISplitEntry[] = [
    {
      label: 'Contractor GST',
      hint: 'Goes when verified',
      icon: 'pi pi-percentage',
      amount: gst.salesGst - gst.salesGstVerified,
      always: 'give',
    },
    {
      label: 'Vendor TDS',
      hint: 'Goes when its challan is paid',
      icon: 'pi pi-percentage',
      amount: vendorBank.tdsDeducted - cash.cashOut.tdsDeposited,
      always: 'give',
    },
    {
      label: 'Vendor GST',
      hint: 'Comes in when verified',
      icon: 'pi pi-percentage',
      amount: gst.vendorGstVerified - gst.inputGstCredit,
      always: 'come',
    },
    {
      label: "Contractor's advance",
      hint: 'Our bill for it is still to go',
      icon: 'pi pi-building',
      amount: profit.contractorAdvance.advanceAmount,
    },
    {
      label: 'To pay vendors',
      hint: 'Bills not paid yet',
      icon: 'pi pi-shopping-cart',
      amount: vendorBank.stillToPay,
    },
    {
      label: 'Salary to pay',
      hint: 'Approved, not paid yet',
      icon: 'pi pi-users',
      amount: salaryPending(report),
    },
    {
      label: 'Still to receive',
      hint: 'Billed, contractor has not paid yet',
      icon: 'pi pi-clock',
      amount: -toReceive,
    },
    {
      label: 'Contractor TDS',
      hint: 'Comes in when verified',
      icon: 'pi pi-percentage',
      amount: profit.cash.tdsCredit - profit.moneyIn.contractorTds,
      always: 'come',
    },
    {
      label: 'Our advance with vendors',
      hint: 'Their bill is still to come',
      icon: 'pi pi-shopping-cart',
      amount: -profit.vendorBank.advanceWithVendors,
    },
  ];
  // Money not tied to a bill or an advance, if any.
  pending.push({
    label: 'Other adjustments',
    hint: 'Not tied to a bill or an advance',
    icon: 'pi pi-sliders-h',
    amount:
      -profit.cash.invested -
      earned -
      pending.reduce((sum, line) => sum + line.amount, 0),
  });
  const lines = pending.map(line => {
    const amount = round2(line.amount);
    return { ...line, amount, hint: amount ? line.hint : 'Nothing pending' };
  });
  const linesOf = (side: 'give' | 'come'): IProfitabilitySplitLine[] =>
    lines.filter(line =>
      line.amount ? line.amount > 0 === (side === 'give') : line.always === side
    );

  return {
    total: round2(-profit.cash.invested),
    isSettled: lines.every(line => line.amount === 0),
    groups: [
      {
        title: 'Ours',
        tone: earned < 0 ? ('loss' as const) : ('profit' as const),
        lines: [
          {
            label: earned < 0 ? 'Our loss' : 'Our profit',
            hint: 'What we billed, less all costs',
            icon: 'pi pi-chart-line',
            amount: earned,
          },
        ],
      },
      {
        title: 'Not ours, still to give',
        tone: 'tied' as const,
        lines: linesOf('give'),
      },
      {
        title: 'Ours, but not with us yet',
        tone: 'pending' as const,
        lines: linesOf('come'),
      },
    ],
  };
}
