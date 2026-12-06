import { ISalarySplitPartConfig } from '@features/payroll-management/types/payroll.interface';

/** Figures the current revision takes from the live structure (older snapshots predate the payroll rules). */
export const LIVE_SALARY_FIGURE_KEYS = [
  'basic',
  'hra',
  'conveyanceAllowance',
  'medicalAllowance',
  'specialAllowance',
  'pfApplicable',
  'grossSalary',
  'employeePf',
  'employeeEsic',
  'totalDeductions',
  'netSalary',
  'employerPf',
  'employerEsic',
  'ctc',
] as const;

/** Parts of the gross in the salary split editor, in display order. */
export const SALARY_SPLIT_PARTS: readonly ISalarySplitPartConfig[] = [
  {
    key: 'basicSalary',
    label: 'Basic Salary',
    editable: true,
    colorClass: 'split--basic',
  },
  { key: 'hra', label: 'HRA', editable: true, colorClass: 'split--hra' },
  {
    key: 'specialAllowance',
    label: 'Special Allowance',
    editable: false,
    colorClass: 'split--special',
  },
];
