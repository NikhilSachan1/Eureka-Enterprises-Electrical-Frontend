import { ICompanyPnlTableRow } from '@features/site-management/company-profitability/types/company-profitability.interface';

/** A project with the length of its bar, 0 – 100: right of the middle is profit, left is loss. */
export interface IProfitabilityDashboardProject extends ICompanyPnlTableRow {
  bar: number;
}
