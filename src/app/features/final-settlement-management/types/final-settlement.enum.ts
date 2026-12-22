/** Where a settlement stands. */
export enum EFinalSettlementStatus {
  /** Open: everything is read live, and each amount is settled where it belongs. */
  DRAFT = 'DRAFT',
  /** Everything is settled; the employee is archived. */
  CLOSED = 'CLOSED',
  CANCELLED = 'CANCELLED',
}

export enum EFinalSettlementEventKind {
  STARTED = 'STARTED',
  RECALCULATED = 'RECALCULATED',
  PAYSLIP_MADE = 'PAYSLIP_MADE',
  ADDED_TO_EXPENSE = 'ADDED_TO_EXPENSE',
  EXPENSE_SETTLED = 'EXPENSE_SETTLED',
  FUEL_SETTLED = 'FUEL_SETTLED',
  /** An entry of the settlement was rejected on the expense or fuel page. */
  ENTRY_REJECTED = 'ENTRY_REJECTED',
  CLOSED = 'CLOSED',
  CANCELLED = 'CANCELLED',
}

export enum ESettlementLineKind {
  SALARY = 'SALARY',
  LEAVE = 'LEAVE',
  EXPENSE = 'EXPENSE',
  FUEL = 'FUEL',
  NOTICE = 'NOTICE',
  SALARY_ADJUSTMENT = 'SALARY_ADJUSTMENT',
}

/** Where the payslip of the last month stands. */
export enum ESettlementPayslipState {
  NOT_MADE = 'NOT_MADE',
  /** Made for another last working day, and not paid yet. */
  WRONG_DAYS = 'WRONG_DAYS',
  UNPAID = 'UNPAID',
  PAID = 'PAID',
}

/** The ledgers settled from the page; the value is the API's URL segment. */
export enum ESettlementLedger {
  EXPENSE = 'expense',
  FUEL = 'fuel',
}

export enum EClearanceItem {
  ASSETS = 'ASSETS',
  VEHICLES = 'VEHICLES',
  SITES = 'SITES',
  PENDING_LEAVES = 'PENDING_LEAVES',
  PENDING_EXPENSES = 'PENDING_EXPENSES',
  PENDING_FUEL = 'PENDING_FUEL',
  PENDING_ATTENDANCE = 'PENDING_ATTENDANCE',
  UNPAID_PAYSLIPS = 'UNPAID_PAYSLIPS',
}

/** The PDFs of a closed settlement; the value is the API's URL segment. */
export enum ESettlementDocument {
  RELIEVING_LETTER = 'relieving-letter',
}

/** How far the attendance of one day is. */
export enum ESettlementDayState {
  FINAL = 'FINAL',
  /** Checked in, or waiting for approval. */
  PENDING = 'PENDING',
  /** The day is over with no attendance. */
  MISSING = 'MISSING',
  UPCOMING = 'UPCOMING',
}

/** What has to be done before closing, in order; the value of the open one is in the page's URL. */
export enum ESettlementStep {
  ASSETS = 'assets',
  VEHICLES = 'vehicles',
  SITES = 'sites',
  ATTENDANCE = 'attendance',
  LEAVE_APPROVAL = 'leave-approval',
  LEAVE = 'leave',
  NOTICE = 'notice',
  EXPENSE = 'expense',
  FUEL = 'fuel',
  SALARY = 'salary',
}

/** What HR does on one settlement; each opens its dialog. */
export enum EFinalSettlementAction {
  PAYSLIP = 'PAYSLIP',
  /** Each amount goes on the expense ledger on its own. */
  ADD_LEAVE = 'ADD_LEAVE',
  ADD_NOTICE = 'ADD_NOTICE',
  ADD_SALARY_ADJUSTMENT = 'ADD_SALARY_ADJUSTMENT',
  SETTLE_EXPENSE = 'SETTLE_EXPENSE',
  SETTLE_FUEL = 'SETTLE_FUEL',
  CLOSE = 'CLOSE',
  CANCEL = 'CANCEL',
}
