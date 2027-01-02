import {
  buildDonutChart,
  compactInr,
} from '@features/site-management/project-profitability/utility/profitability-chart.util';
import { inr } from '@features/site-management/project-profitability/utility/profitability-number.util';
import {
  EChartLegendAlign,
  EChartLegendPosition,
  EChartType,
  IBarChartDataset,
  IChartsConfig,
} from '@shared/types';
import { COMPANY_PNL_CHART_COLORS } from '../constants/company-profitability.constants';
import {
  ICompanyPnlFigures,
  ICompanyPnlPeriod,
  TCompanyPnlBasis,
} from '../types/company-profitability.interface';

/** Two bars a month (or day), what is left in the tooltip. */
export function buildPeriodChart(
  periods: ICompanyPnlPeriod[],
  basis: TCompanyPnlBasis
): IChartsConfig {
  const colors = COMPANY_PNL_CHART_COLORS;
  const bar = (
    label: string,
    color: string,
    value: (figures: ICompanyPnlFigures) => number
  ): IBarChartDataset => ({
    label,
    data: periods.map(({ figures }) => value(figures)),
    backgroundColor: color,
    hoverBackgroundColor: color,
    borderColor: color,
    borderWidth: 0,
    hoverBorderWidth: 0,
    borderRadius: 5,
    barPercentage: 0.85,
    categoryPercentage: periods.length <= 3 ? 0.3 : 0.62,
  });
  const left = (index: number): string => {
    const { profit, moneyLeft } = periods[index].figures;
    return basis === 'bills'
      ? `${profit < 0 ? 'Loss' : 'Profit'}: ${inr(Math.abs(profit))}`
      : `Money in less out: ${inr(moneyLeft)}`;
  };

  return {
    chartType: EChartType.BAR,
    labels: periods.map(({ label }) => label),
    datasets:
      basis === 'bills'
        ? [
            bar('Billed', colors.in, figures => figures.billed),
            bar('Costs', colors.out, figures => figures.costs),
          ]
        : [
            bar('Money in', colors.in, figures => figures.moneyIn),
            bar('Money out', colors.out, figures => figures.moneyOut),
          ],
    options: {
      responsive: true,
      maintainAspectRatio: false,
      showLegend: true,
      legendPosition: EChartLegendPosition.TOP,
      legendAlign: EChartLegendAlign.END,
      enableTooltip: true,
      animationDuration: 600,
      beginAtZero: true,
      showXGrid: false,
      showYGrid: true,
      YAxisTicksLimit: 6,
      formatTick: compactInr,
      formatValue: inr,
      formatFooter: left,
    },
  };
}

/** One line of profit: green above zero, red below it. */
export function buildProfitChart(
  labels: string[],
  profits: number[],
  name: string
): IChartsConfig {
  const colors = COMPANY_PNL_CHART_COLORS;
  const points = profits.map(profit =>
    profit < 0 ? colors.loss : colors.profit
  );
  return {
    chartType: EChartType.LINE,
    labels,
    datasets: [
      {
        label: name,
        data: profits,
        borderColor: colors.line,
        borderWidth: 2.5,
        // Straight: a smoothed line would dip below those that made no loss.
        tension: 0,
        fill: {
          target: 'origin',
          above: `${colors.profit}26`,
          below: `${colors.loss}1f`,
        },
        pointBackgroundColor: points,
        pointBorderColor: points,
        pointRadius: profits.length > 12 ? 3 : 5,
        pointHoverRadius: 7,
      },
    ],
    options: {
      responsive: true,
      maintainAspectRatio: false,
      showLegend: false,
      enableTooltip: true,
      animationDuration: 600,
      beginAtZero: true,
      showXGrid: false,
      showYGrid: true,
      YAxisTicksLimit: 6,
      formatTick: compactInr,
      formatValue: inr,
    },
  };
}

export function buildCostChart(
  heads: { label: string; amount: number; color: string }[]
): IChartsConfig | null {
  return buildDonutChart(heads, { title: 'Costs', cutout: '70%' });
}
