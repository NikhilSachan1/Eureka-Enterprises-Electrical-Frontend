/** Event in a payslip's activity timeline (backend payroll_status_logs.action). */
export enum EPayslipLogAction {
  GENERATED = 'GENERATED',
  EDITED = 'EDITED',
  STATUS_CHANGED = 'STATUS_CHANGED',
  APPROVED = 'APPROVED',
  PAID = 'PAID',
  CANCELLED = 'CANCELLED',
}

export enum EPayrollChangeType {
  UPDATE = 'UPDATE',
  CREATE = 'CREATE',
  INCREMENT = 'INCREMENT',
  RULES_UPDATE = 'RULES_UPDATE',
}

export enum ESalaryIncrementType {
  ANNUAL = 'ANNUAL',
  MONTHLY = 'MONTHLY',
}

export enum EPayslipStatus {
  DRAFT = 'DRAFT',
  GENERATED = 'GENERATED',
  APPROVED = 'APPROVED',
  PAID = 'PAID',
  CANCELLED = 'CANCELLED',
}
