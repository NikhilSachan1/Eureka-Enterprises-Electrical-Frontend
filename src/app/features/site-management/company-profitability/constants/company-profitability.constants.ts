import { TProfitabilityTone } from '@features/site-management/project-profitability/types/project-profitability.interface';
import { ICompanyPnlRowDto } from '../types/company-profitability.dto';
import {
  ICompanyPnlOption,
  TCompanyPnlChart,
  TCompanyPnlGroup,
} from '../types/company-profitability.interface';

export const COMPANY_PNL_CHART_OPTIONS: ICompanyPnlOption<TCompanyPnlChart>[] =
  [
    { key: 'profit', label: 'Profit / Loss' },
    { key: 'bills', label: 'On bills' },
    { key: 'bank', label: 'In bank' },
  ];

export const COMPANY_PNL_GROUPS: TCompanyPnlGroup[] = ['project', 'period'];

/** What the costs are made of. Names and colours are those of the project page. */
export const COMPANY_PNL_COST_HEADS: {
  label: string;
  icon: string;
  tone: TProfitabilityTone;
  color: string;
  amount: (row: ICompanyPnlRowDto) => number;
}[] = [
  {
    label: 'Vendors',
    icon: 'pi pi-shopping-cart',
    tone: 'vendor',
    color: '#6366f1',
    amount: row => row.purchaseTaxable + row.nonCreditableGst + row.advanceLoss,
  },
  {
    label: 'Salary',
    icon: 'pi pi-users',
    tone: 'employee',
    color: '#0ea5e9',
    amount: row => row.salary,
  },
  {
    label: 'Staff expenses',
    icon: 'pi pi-receipt',
    tone: 'expense',
    color: '#ec4899',
    amount: row => row.expense,
  },
  {
    label: 'Fuel',
    icon: 'pi pi-car',
    tone: 'fuel',
    color: '#f59e0b',
    amount: row => row.fuel,
  },
];

export const COMPANY_PNL_CHART_COLORS = {
  // Blue, not green: green and orange look alike to colour-blind readers.
  in: '#2563eb',
  out: '#f97316',
  profit: '#16a34a',
  loss: '#dc2626',
  line: '#4f46e5',
} as const;
