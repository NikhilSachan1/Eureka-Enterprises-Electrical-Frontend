import {
  IProfitabilityKpi,
  IProfitabilityKpiShare,
  IProfitabilityMoneySplit,
  IProfitabilityView,
  IProjectProfitabilityReport,
} from '../types/project-profitability.interface';
import { buildPayments } from './profitability-cash.util';
import { buildLedger } from './profitability-ledger.util';
import { buildMoneySplit } from './profitability-money-split.util';
import { percent, round2 } from './profitability-number.util';

/**
 * Turns the API report into what the page shows. Two figures, never mixed: profit is on
 * bills, paid or not; our money is only what really moved. A name stands for one figure everywhere.
 */
export function buildProfitabilityView(
  report: IProjectProfitabilityReport
): IProfitabilityView {
  const cash = cashKpi(report);
  return {
    kpis: [profitKpi(report), cash, receiveKpi(report)],
    ledger: buildLedger(report, cash.label),
    payments: buildPayments(report),
  };
}

/** Sales billed less every cost, paid or not. */
function profitKpi(report: IProjectProfitabilityReport): IProfitabilityKpi {
  const { invoiceProfit, costs } = report.profitabilitySummary;
  const isLoss = invoiceProfit.profit < 0;
  return {
    key: 'profit',
    label: isLoss ? 'Loss' : 'Profit',
    icon: 'pi pi-chart-line',
    tone: isLoss ? 'loss' : 'profit',
    amount: invoiceProfit.profit,
    hint: !invoiceProfit.revenue
      ? 'Nothing billed yet, only costs so far'
      : isLoss
        ? 'Our costs are more than what we billed'
        : 'Left from what we billed, after all costs',
    share: invoiceProfit.revenue
      ? buildShare(
          Math.abs(invoiceProfit.marginPercentage),
          isLoss ? 'loss' : 'margin'
        )
      : null,
    sides: [
      { label: 'Billed, before GST', amount: invoiceProfit.revenue },
      { label: 'All costs', amount: costs.total },
    ],
    split: null,
  };
}

/** What the cash figure is called: money left is the contractor's until everything is settled. */
function cashName(
  isSurplus: boolean,
  split: IProfitabilityMoneySplit | null
): { label: string; hint: string } {
  if (!isSurplus) {
    return {
      label: 'Our money in the project',
      hint: 'Paid more than we received, as of today',
    };
  }
  return split?.isSettled
    ? {
        label: 'Our money in hand',
        hint: 'Everything is settled, this is our profit',
      }
    : {
        label: "Contractor's money left with us",
        hint: 'Received more than we paid. This is not profit.',
      };
}

/** What really went out less what really came in. */
function cashKpi(report: IProjectProfitabilityReport): IProfitabilityKpi {
  const { cashIn, cashOut, invested } = report.profitabilitySummary.cash;
  const isSurplus = invested < 0;
  const split = isSurplus ? buildMoneySplit(report) : null;
  const { label, hint } = cashName(isSurplus, split);
  const moneyIn = { label: 'Money in', amount: cashIn };
  const moneyOut = { label: 'Money out', amount: cashOut.total };
  const share = percent(Math.abs(invested), isSurplus ? cashIn : cashOut.total);
  return {
    key: 'cash',
    label,
    icon: 'pi pi-wallet',
    tone: isSurplus ? 'profit' : 'tied',
    amount: Math.abs(invested),
    hint,
    share: share
      ? buildShare(share, isSurplus ? 'left over' : 'our share')
      : null,
    sides: isSurplus ? [moneyIn, moneyOut] : [moneyOut, moneyIn],
    split,
  };
}

/** Billed with GST, less TDS and what is already settled. */
function receiveKpi(report: IProjectProfitabilityReport): IProfitabilityKpi {
  const pay = report.paymentSummary.salesPaymentSummary;
  const settled = round2(pay.totalPaymentReceived + pay.advanceAdjustedAmount);
  const left = pay.outstandingReceivableAmount;
  const isPending = left > 0;
  return {
    key: 'receive',
    label: 'Still to receive',
    icon: 'pi pi-clock',
    tone: isPending ? 'pending' : 'profit',
    amount: left,
    hint: isPending
      ? 'From the contractor, already billed'
      : 'Nothing pending from the contractor',
    share:
      pay.netReceivableAmount > 0
        ? buildShare(
            isPending ? percent(left, pay.netReceivableAmount) : 100,
            isPending ? 'pending' : 'settled'
          )
        : null,
    sides: [
      { label: 'Billed, with GST, less TDS', amount: pay.netReceivableAmount },
      { label: 'Settled, with advance', amount: settled },
    ],
    split: null,
  };
}

function buildShare(value: number, label: string): IProfitabilityKpiShare {
  return { value, label, fill: Math.min(100, value) };
}
