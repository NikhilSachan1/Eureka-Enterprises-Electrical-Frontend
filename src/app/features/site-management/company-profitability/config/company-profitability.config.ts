import { APP_PERMISSION } from '@core/constants';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { IPageHeaderConfig } from '@shared/types';
import { ICompanyPnlLink } from '../types/company-profitability.interface';

export const COMPANY_PROFITABILITY_PAGE_HEADER_CONFIG: IPageHeaderConfig = {
  title: 'Company Profitability',
  subtitle: 'Profit of the whole company, for a year or a month',
  showFinancialYear: true,
  hideAllFinancialYears: true,
  // The month dropdown.
  showHeaderFilter: true,
  showHeaderButton: false,
};

/** Profitability page of one project; takes `projectId` as a query param. */
export const PROJECT_PROFITABILITY_ROUTE = [
  ROUTE_BASE_PATHS.SITE.BASE,
  ROUTE_BASE_PATHS.SITE.PROJECT,
  ROUTES.SITE.PROJECT.WORKSPACE,
  ROUTES.SITE.PROJECT.PROFITABILITY,
];

/** This page; takes an optional `month` (YYYY-MM) as a query param. */
export const COMPANY_PROFITABILITY_ROUTE = [
  '/',
  ROUTE_BASE_PATHS.SITE.BASE,
  ROUTE_BASE_PATHS.SITE.COMPANY_PROFITABILITY,
];

/** The ledgers with every bill, for the same financial year. */
export const COMPANY_PROFITABILITY_LEDGER_LINKS: (ICompanyPnlLink & {
  permission: string;
})[] = [
  {
    label: 'All contractor bills',
    route: ledgerRoute(ROUTES.LEDGER.CONTRACTOR),
    permission: APP_PERMISSION.LEDGER.CONTRACTOR_VIEW,
  },
  {
    label: 'All vendor bills',
    route: ledgerRoute(ROUTES.LEDGER.VENDOR),
    permission: APP_PERMISSION.LEDGER.VENDOR_VIEW,
  },
];

function ledgerRoute(side: string): string[] {
  return ['/', ROUTE_BASE_PATHS.SITE.BASE, ROUTE_BASE_PATHS.SITE.LEDGER, side];
}
