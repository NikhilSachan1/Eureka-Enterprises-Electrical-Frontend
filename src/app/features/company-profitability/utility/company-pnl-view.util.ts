import { IFinancialYearRange } from '@core/types/financial-year.interface';
import { IProfitabilityKpi } from '@features/site-management/project-profitability/types/project-profitability.interface';
import {
  percent,
  round2,
} from '@features/site-management/project-profitability/utility/profitability-number.util';
import { COMPANY_PNL_COST_HEADS } from '../constants/company-profitability.constants';
import {
  ICompanyPnlRowDto,
  ICompanyProfitabilityGetResponseDto,
} from '../types/company-profitability.dto';
import {
  ICompanyPnlChart,
  ICompanyPnlFigures,
  ICompanyPnlOverview,
  ICompanyPnlPeriod,
  ICompanyPnlTable,
  ICompanyPnlTableRow,
  ICompanyPnlView,
} from '../types/company-profitability.interface';
import {
  buildCostChart,
  buildPeriodChart,
  buildProfitChart,
} from './company-pnl-chart.util';
import {
  dayLabel,
  daysToShow,
  monthLabel,
  monthOf,
  monthsToShow,
} from './company-pnl-months.util';

/**
 * Turns the API rows into what the page shows. Profit is on bills, paid or not; money in and out
 * is only what really moved. With a month picked everything is of that month, day by day.
 */
export function buildCompanyPnlView(
  report: ICompanyProfitabilityGetResponseDto,
  range: IFinancialYearRange,
  pickedMonth: string
): ICompanyPnlView {
  const months = monthsToShow(report.rows, range).map(key => ({
    key,
    label: monthLabel(key),
    figures: addUp(report.rows.filter(row => monthOf(row) === key)),
  }));
  const rows = pickedMonth
    ? report.rows.filter(row => monthOf(row) === pickedMonth)
    : report.rows;
  const periods = pickedMonth
    ? daysToShow(rows, pickedMonth).map(key => ({
        key,
        label: dayLabel(key),
        figures: addUp(rows.filter(row => row.date === key)),
      }))
    : months;

  return {
    overview: buildOverview(rows, periods, pickedMonth),
    tables: {
      project: projectTable(report, rows),
      period: periodTable(rows, periods, pickedMonth),
    },
  };
}

function buildOverview(
  rows: ICompanyPnlRowDto[],
  periods: ICompanyPnlPeriod[],
  pickedMonth: string
): ICompanyPnlOverview {
  const figures = addUp(rows);
  const heads = COMPANY_PNL_COST_HEADS.map(({ amount, ...head }) => {
    const total = round2(sum(rows, amount));
    return { ...head, amount: total, percent: percent(total, figures.costs) };
  });
  const barsTitle = pickedMonth
    ? `Day by day, ${monthLabel(pickedMonth)}`
    : 'Month by month';
  return {
    kpis: [profitKpi(figures), moneyKpi(figures), receiveKpi(figures)],
    charts: {
      profit: profitChart(periods, pickedMonth),
      bills: {
        title: barsTitle,
        hint: 'What we billed and what it cost, paid or not.',
        config: buildPeriodChart(periods, 'bills'),
      },
      bank: {
        title: barsTitle,
        hint: 'What really came in and went out.',
        config: buildPeriodChart(periods, 'bank'),
      },
    },
    costHeads: heads,
    costTotal: figures.costs,
    costChart: buildCostChart(heads),
  };
}

/** Each month's profit; within a month it adds up day by day, to end on the month's profit. */
function profitChart(
  periods: ICompanyPnlPeriod[],
  pickedMonth: string
): ICompanyPnlChart {
  const labels = periods.map(({ label }) => label);
  const profits = periods.map(({ figures }) => figures.profit);
  if (!pickedMonth) {
    return {
      title: 'Profit by month',
      hint: 'What we billed less what it cost. Below zero is a loss.',
      config: buildProfitChart(labels, profits, 'Profit / Loss'),
    };
  }
  let total = 0;
  const soFar = profits.map(profit => (total = round2(total + profit)));
  return {
    title: `Profit through ${monthLabel(pickedMonth)}`,
    hint: 'Adds up day by day, so the last point is the whole month. Salary counts on the last day.',
    config: buildProfitChart(labels, soFar, 'Profit / Loss so far'),
  };
}

// ── Figures ─────────────────────────────────────────────────────────────────

function addUp(rows: ICompanyPnlRowDto[]): ICompanyPnlFigures {
  const billed = round2(
    sum(rows, row => row.salesTaxable + row.advanceRetained)
  );
  const costs = round2(
    sum(rows, row =>
      COMPANY_PNL_COST_HEADS.reduce(
        (total, head) => total + head.amount(row),
        0
      )
    )
  );
  const profit = round2(billed - costs);
  const moneyIn = round2(sum(rows, row => row.cashIn));
  const moneyOut = round2(sum(rows, row => row.cashOut));
  return {
    billed,
    costs,
    profit,
    margin: billed > 0 ? round2((profit / billed) * 100) : null,
    moneyIn,
    moneyOut,
    moneyLeft: round2(moneyIn - moneyOut),
    netReceivable: round2(sum(rows, row => row.netReceivable)),
    receivableSettled: round2(sum(rows, row => row.receivableSettled)),
    stillToReceive: round2(sum(rows, row => row.stillToReceive)),
    stillToPay: round2(sum(rows, row => row.stillToPay)),
  };
}

function sum(
  rows: ICompanyPnlRowDto[],
  value: (row: ICompanyPnlRowDto) => number
): number {
  return rows.reduce((total, row) => total + value(row), 0);
}

// ── Cards ───────────────────────────────────────────────────────────────────

function profitKpi(figures: ICompanyPnlFigures): IProfitabilityKpi {
  const isLoss = figures.profit < 0;
  return {
    key: 'profit',
    label: isLoss ? 'Loss' : 'Profit',
    icon: 'pi pi-chart-line',
    tone: isLoss ? 'loss' : 'profit',
    amount: figures.profit,
    hint: !figures.billed
      ? figures.costs
        ? 'Nothing billed, only costs'
        : 'Nothing billed or spent'
      : isLoss
        ? 'Our costs are more than what we billed'
        : 'Left from what we billed, after all costs',
    share:
      figures.margin === null
        ? null
        : share(Math.abs(figures.margin), isLoss ? 'loss' : 'margin'),
    sides: [
      { label: 'Billed, before GST', amount: figures.billed },
      { label: 'All costs', amount: figures.costs },
    ],
    split: null,
  };
}

function moneyKpi(figures: ICompanyPnlFigures): IProfitabilityKpi {
  const isShort = figures.moneyLeft < 0;
  const part = percent(
    Math.abs(figures.moneyLeft),
    isShort ? figures.moneyOut : figures.moneyIn
  );
  return {
    key: 'cash',
    label: 'Money in less out',
    icon: 'pi pi-wallet',
    tone: isShort ? 'tied' : 'profit',
    amount: figures.moneyLeft,
    hint: isShort
      ? 'We paid more than we received'
      : 'We received more than we paid. This is not profit.',
    share: part ? share(part, isShort ? 'short' : 'left over') : null,
    sides: [
      { label: 'Money in', amount: figures.moneyIn },
      { label: 'Money out', amount: figures.moneyOut },
    ],
    split: null,
  };
}

function receiveKpi(figures: ICompanyPnlFigures): IProfitabilityKpi {
  const isPending = figures.stillToReceive > 0;
  return {
    key: 'receive',
    label: 'Still to receive',
    icon: 'pi pi-clock',
    tone: isPending ? 'pending' : 'profit',
    amount: figures.stillToReceive,
    hint: isPending
      ? 'From contractors on these bills, as of today'
      : 'Nothing pending from contractors',
    share:
      figures.netReceivable > 0
        ? share(
            isPending
              ? percent(figures.stillToReceive, figures.netReceivable)
              : 100,
            isPending ? 'pending' : 'settled'
          )
        : null,
    sides: [
      { label: 'Billed, with GST, less TDS', amount: figures.netReceivable },
      { label: 'Settled, with advance', amount: figures.receivableSettled },
    ],
    split: null,
  };
}

function share(value: number, label: string): IProfitabilityKpi['share'] {
  return { value, label, fill: Math.min(100, value) };
}

// ── Tables ──────────────────────────────────────────────────────────────────

/** Most profitable first; what is on no project comes last. */
function projectTable(
  report: ICompanyProfitabilityGetResponseDto,
  rows: ICompanyPnlRowDto[]
): ICompanyPnlTable {
  const projects: ICompanyPnlTableRow[] = report.projects
    .map(project => ({
      project,
      rows: rows.filter(row => row.siteId === project.siteId),
    }))
    .filter(item => item.rows.length)
    .map(item => ({
      key: item.project.siteId,
      label: item.project.name,
      hint: statusText(item.project.status),
      icon: 'pi pi-briefcase',
      projectId: item.project.siteId,
      month: null,
      figures: addUp(item.rows),
    }))
    .sort((a, b) => b.figures.profit - a.figures.profit);
  const others = rows.filter(row => row.siteId === null);
  if (others.length) {
    projects.push({
      key: 'none',
      label: 'Not on any project',
      hint: 'Office staff, and staff between projects',
      icon: 'pi pi-building',
      projectId: null,
      month: null,
      figures: addUp(others),
    });
  }
  return { nameHeader: 'Project', rows: projects, total: addUp(rows) };
}

/** Latest first. Of a month only the days with something on them. */
function periodTable(
  rows: ICompanyPnlRowDto[],
  periods: ICompanyPnlPeriod[],
  pickedMonth: string
): ICompanyPnlTable {
  const used = new Set(rows.map(row => row.date));
  return {
    nameHeader: pickedMonth ? 'Day' : 'Month',
    rows: periods
      .filter(({ key }) => !pickedMonth || used.has(key))
      .reverse()
      .map(({ key, label, figures }) => ({
        key,
        label,
        hint: '',
        icon: 'pi pi-calendar',
        projectId: null,
        month: pickedMonth ? null : key,
        figures,
      })),
    total: addUp(rows),
  };
}

/** "on_hold" → "On hold" */
function statusText(status: string): string {
  const text = status.replace(/_/g, ' ').toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}
