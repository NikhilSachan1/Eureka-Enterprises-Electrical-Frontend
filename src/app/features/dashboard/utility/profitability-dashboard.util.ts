import { ICompanyPnlTable } from '@features/site-management/company-profitability/types/company-profitability.interface';
import { IProfitabilityDashboardProject } from '../types/profitability-dashboard.interface';

/** Projects with bars to compare them: the biggest profit or loss fills its half. */
export function dashboardProjects(
  table: ICompanyPnlTable
): IProfitabilityDashboardProject[] {
  const biggest = Math.max(
    ...table.rows.map(row => Math.abs(row.figures.profit)),
    1
  );
  return table.rows.map(row => ({
    ...row,
    bar: (Math.abs(row.figures.profit) / biggest) * 100,
  }));
}
