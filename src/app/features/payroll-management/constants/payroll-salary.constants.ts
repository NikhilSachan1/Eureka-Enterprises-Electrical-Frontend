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
