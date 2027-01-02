import { IProfitabilityEntryTab } from '../types/profitability-detail.interface';
import {
  TProfitabilityParty,
  TProfitabilityPaymentGroup,
  TProfitabilityTone,
} from '../types/project-profitability.interface';

/** Entries shown before "Show all". */
export const PROFITABILITY_ENTRY_LIMIT = 50;

export const PROFITABILITY_ENTRY_TABS: IProfitabilityEntryTab[] = [
  {
    key: 'all',
    label: 'All payments',
    icon: 'pi pi-book',
    tone: 'tied',
    title: 'All payments',
    subtitle:
      "Oldest first. In the last column, minus means the contractor's money is still in hand, plus means our own money is in.",
  },
  {
    key: 'contractor',
    label: 'Contractor',
    icon: 'pi pi-building',
    tone: 'revenue',
    title: 'Contractor ledger',
    subtitle:
      'Our invoices and the money received, together. Balance = what they still owe us.',
  },
  {
    key: 'vendor',
    label: 'Vendors',
    icon: 'pi pi-shopping-cart',
    tone: 'vendor',
    title: 'Vendor ledger',
    subtitle:
      'Vendor invoices and what we paid, together. Balance = what we still owe all vendors, TDS included.',
  },
  {
    key: 'salary',
    label: 'Salary',
    icon: 'pi pi-users',
    tone: 'employee',
    title: 'Salary ledger',
    subtitle:
      'Salary for the days here and what is paid, together. Balance = salary still to pay.',
  },
  {
    key: 'staff',
    label: 'Site expenses & fuel',
    icon: 'pi pi-receipt',
    tone: 'expense',
    title: 'Site expense ledger',
    subtitle:
      'Money given to staff and what they spent, together. Balance = money still with all staff.',
  },
  {
    key: 'gst',
    label: 'GST',
    icon: 'pi pi-percentage',
    tone: 'govt',
    title: 'GST ledger',
    subtitle:
      'Contractor GST less vendor GST. Each bill goes off once verified in the GST summary. Balance = GST still to give.',
  },
];

/** How each payment looks, and the party it belongs to. */
export const PROFITABILITY_PAYMENT_GROUPS: Record<
  TProfitabilityPaymentGroup,
  { icon: string; tone: TProfitabilityTone; party: TProfitabilityParty }
> = {
  CONTRACTOR: { icon: 'pi pi-building', tone: 'revenue', party: 'contractor' },
  VENDOR: { icon: 'pi pi-shopping-cart', tone: 'vendor', party: 'vendor' },
  TDS: { icon: 'pi pi-percentage', tone: 'govt', party: 'vendor' },
  SALARY: { icon: 'pi pi-users', tone: 'employee', party: 'salary' },
  EXPENSE: { icon: 'pi pi-receipt', tone: 'expense', party: 'staff' },
  FUEL: { icon: 'pi pi-car', tone: 'fuel', party: 'staff' },
  GST: { icon: 'pi pi-percentage', tone: 'govt', party: 'gst' },
  TDS_CREDIT: {
    icon: 'pi pi-percentage',
    tone: 'revenue',
    party: 'contractor',
  },
};
