import {
  IProfitabilityKpi,
  TProfitabilityTone,
} from '@features/site-management/project-profitability/types/project-profitability.interface';
import { IChartsConfig } from '@shared/types';

/** What a set of months or projects adds up to. */
export interface ICompanyPnlFigures {
  /** Sales before GST, with contractor advances retained. */
  billed: number;
  costs: number;
  /** billed − costs. */
  profit: number;
  /** Profit on what was billed, null when nothing was. */
  margin: number | null;
  moneyIn: number;
  moneyOut: number;
  /** moneyIn − moneyOut. */
  moneyLeft: number;
  /** Bills with GST, less TDS, and what is settled of them today. */
  netReceivable: number;
  receivableSettled: number;
  stillToReceive: number;
  stillToPay: number;
}

/** Bars are on bills, or on money that moved. */
export type TCompanyPnlBasis = 'bills' | 'bank';
/** What the chart shows. */
export type TCompanyPnlChart = 'profit' | TCompanyPnlBasis;
/** The table has a row per project, or per month (per day when a month is picked). */
export type TCompanyPnlGroup = 'project' | 'period';

/** One step of the charts: a month of the year, or a day of the month picked. */
export interface ICompanyPnlPeriod {
  key: string;
  label: string;
  figures: ICompanyPnlFigures;
}

export interface ICompanyPnlOption<T extends string> {
  key: T;
  label: string;
}

export interface ICompanyPnlLink {
  label: string;
  route: string[];
}

/** Month to pick. */
export interface ICompanyPnlMonth {
  /** YYYY-MM; empty for every month together. */
  key: string;
  label: string;
}

/** Part of the costs. */
export interface ICompanyPnlCostHead {
  label: string;
  icon: string;
  tone: TProfitabilityTone;
  amount: number;
  percent: number;
}

export interface ICompanyPnlTableRow {
  key: string;
  label: string;
  hint: string;
  icon: string;
  /** Project the row opens, if it is one. */
  projectId: string | null;
  /** Month the row picks, if it is one. */
  month: string | null;
  figures: ICompanyPnlFigures;
}

export interface ICompanyPnlTable {
  nameHeader: string;
  rows: ICompanyPnlTableRow[];
  total: ICompanyPnlFigures;
}

export interface ICompanyPnlChart {
  title: string;
  hint: string;
  config: IChartsConfig;
}

/** Figures and charts, shown on the page and on the dashboard. */
export interface ICompanyPnlOverview {
  kpis: IProfitabilityKpi[];
  charts: Record<TCompanyPnlChart, ICompanyPnlChart>;
  costHeads: ICompanyPnlCostHead[];
  costTotal: number;
  costChart: IChartsConfig | null;
}

export interface ICompanyPnlView {
  overview: ICompanyPnlOverview;
  tables: Record<TCompanyPnlGroup, ICompanyPnlTable>;
}
