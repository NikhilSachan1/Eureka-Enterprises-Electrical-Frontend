import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { ICONS, ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { EJobApplicationStageTone } from '@features/recruitment-shared/types/recruitment-card.enum';
import { FINAL_SETTLEMENT_TEXT } from './final-settlement.constants';
import {
  EClearanceItem,
  ESettlementDayState,
  ESettlementLedger,
  ESettlementLineKind,
  ESettlementPayslipState,
  ESettlementStep,
} from '../types/final-settlement.enum';
import {
  ISettlementStepStatus,
  ISettlementStepText,
} from '../types/final-settlement.interface';

export const SETTLEMENT_STEPS = Object.values(ESettlementStep);

/** In the page's URL when the user closed every step. */
export const SETTLEMENT_NO_STEP = 'none';

export const SETTLEMENT_STEP: Record<ESettlementStep, ISettlementStepText> = {
  [ESettlementStep.ASSETS]: {
    icon: ICONS.ASSET.BOX,
    label: 'Assets',
    hint: 'Company assets the employee still holds.',
  },
  [ESettlementStep.VEHICLES]: {
    icon: ICONS.ASSET.CAR,
    label: 'Vehicles',
    hint: 'Company vehicles the employee still holds.',
  },
  [ESettlementStep.SITES]: {
    icon: ICONS.COMMON.MAP_MARKER,
    label: 'Sites',
    hint: 'Sites the employee is still working on.',
  },
  [ESettlementStep.ATTENDANCE]: {
    icon: ICONS.ATTENDANCE.CALENDAR,
    label: 'Attendance',
    hint: 'Attendance has to be final before the salary is made.',
  },
  [ESettlementStep.LEAVE_APPROVAL]: {
    icon: ICONS.LEAVE.GET,
    label: 'Leave approval',
    hint: 'Leave requests have to be decided before the salary is made.',
  },
  [ESettlementStep.LEAVE]: {
    icon: ICONS.LEAVE.CALENDAR_PLUS,
    label: 'Leave encashment',
    hint: 'The leave left is paid with the expenses.',
  },
  [ESettlementStep.NOTICE]: {
    icon: ICONS.COMMON.CLOCK,
    label: 'Notice period',
    hint: 'Notice not served is deducted with the expenses.',
  },
  [ESettlementStep.EXPENSE]: {
    icon: ICONS.EXPENSE.MONEY,
    label: 'Expenses',
    hint: 'Decide what is waiting, then settle the expense ledger to 0.',
  },
  [ESettlementStep.FUEL]: {
    icon: ICONS.ASSET.CAR,
    label: 'Fuel',
    hint: 'Decide what is waiting, then settle the fuel ledger to 0.',
  },
  [ESettlementStep.SALARY]: {
    icon: ICONS.PAYROLL.WALLET,
    label: 'Salary',
    hint: 'The last payslip is made here, and approved and paid in Payroll.',
  },
};

const DONE: ISettlementStepStatus = {
  label: 'Done',
  tone: EJobApplicationStageTone.DONE,
};

export const SETTLEMENT_STEP_STATUS = {
  DONE,
  NOT_CHECKED: { label: 'Not checked', tone: EJobApplicationStageTone.IDLE },
  OPEN: (count: number): ISettlementStepStatus => ({
    label: `${count} open`,
    tone: EJobApplicationStageTone.ACTION,
  }),
  DAYS_TO_COME: (days: string): ISettlementStepStatus => ({
    label: `${days} to come`,
    tone: EJobApplicationStageTone.WAITING,
  }),
  AFTER_LAST_DAY: {
    label: 'From the last day',
    tone: EJobApplicationStageTone.WAITING,
  },
} as const;

/** Each open item: what to do about it, and what an empty list says. */
export const SETTLEMENT_ITEM_TEXT: Record<
  EClearanceItem,
  { hint: string; empty: string }
> = {
  [EClearanceItem.ASSETS]: {
    hint: 'Has to be returned or handed over.',
    empty: 'No asset is with the employee.',
  },
  [EClearanceItem.VEHICLES]: {
    hint: 'Has to be returned or handed over.',
    empty: 'No vehicle is with the employee.',
  },
  [EClearanceItem.SITES]: {
    hint: 'The employee has to be removed from the site.',
    empty: 'Not on any site.',
  },
  [EClearanceItem.PENDING_LEAVES]: {
    hint: 'Has to be approved or rejected.',
    empty: 'No leave is waiting for approval.',
  },
  [EClearanceItem.PENDING_EXPENSES]: {
    hint: '',
    empty: 'No expense is waiting for approval.',
  },
  [EClearanceItem.PENDING_FUEL]: {
    hint: '',
    empty: 'No fuel expense is waiting for approval.',
  },
  [EClearanceItem.PENDING_ATTENDANCE]: {
    hint: 'Approve or mark these days. Until then they count as worked.',
    empty: 'No attendance is pending.',
  },
  [EClearanceItem.UNPAID_PAYSLIPS]: {
    hint: 'Payslips of other months have to be paid.',
    empty: 'Every payslip of other months is paid.',
  },
};

/** Where HR closes each item; `filterKey` is that page's employee filter in the URL. */
export const SETTLEMENT_ITEM_LINK: Record<
  EClearanceItem,
  {
    label: string;
    segments: string[];
    filterKey: string | null;
    permission: string[];
  }
> = {
  [EClearanceItem.ASSETS]: {
    label: 'Open Assets',
    segments: ['/', ROUTE_BASE_PATHS.ASSET, ROUTES.ASSET.LIST],
    filterKey: 'assetAssignee',
    permission: [APP_PERMISSION.ASSET.TABLE_VIEW],
  },
  [EClearanceItem.VEHICLES]: {
    label: 'Open Vehicles',
    segments: [
      '/',
      ROUTE_BASE_PATHS.TRANSPORT,
      ROUTE_BASE_PATHS.VEHICLE,
      ROUTES.VEHICLE.LIST,
    ],
    filterKey: 'vehicleAssignee',
    permission: [APP_PERMISSION.VEHICLE.TABLE_VIEW],
  },
  [EClearanceItem.SITES]: {
    label: 'Open Projects',
    segments: [
      '/',
      ROUTE_BASE_PATHS.SITE.BASE,
      ROUTE_BASE_PATHS.SITE.PROJECT,
      ROUTES.SITE.PROJECT.LIST,
    ],
    filterKey: null,
    permission: [APP_PERMISSION.PROJECT.TABLE_VIEW],
  },
  [EClearanceItem.PENDING_LEAVES]: {
    label: 'Open Leaves',
    segments: ['/', ROUTE_BASE_PATHS.LEAVE, ROUTES.LEAVE.LIST],
    filterKey: 'employeeName',
    permission: [APP_PERMISSION.LEAVE.TABLE_VIEW],
  },
  [EClearanceItem.PENDING_EXPENSES]: {
    label: 'Open Expenses',
    segments: ['/', ROUTE_BASE_PATHS.EXPENSE, ROUTES.EXPENSE.LEDGER],
    filterKey: 'employeeName',
    permission: [APP_PERMISSION.EXPENSE.TABLE_VIEW],
  },
  [EClearanceItem.PENDING_FUEL]: {
    label: 'Open Fuel Expenses',
    segments: [
      '/',
      ROUTE_BASE_PATHS.TRANSPORT,
      ROUTE_BASE_PATHS.FUEL,
      ROUTES.FUEL.LEDGER,
    ],
    filterKey: 'employeeName',
    permission: [APP_PERMISSION.FUEL_EXPENSE.TABLE_VIEW],
  },
  [EClearanceItem.PENDING_ATTENDANCE]: {
    label: 'Open Attendance',
    segments: ['/', ROUTE_BASE_PATHS.ATTENDANCE, ROUTES.ATTENDANCE.LIST],
    filterKey: 'employeeName',
    permission: [APP_PERMISSION.ATTENDANCE.TABLE_VIEW],
  },
  [EClearanceItem.UNPAID_PAYSLIPS]: {
    label: 'Open Payslips',
    segments: ['/', ROUTE_BASE_PATHS.PAYROLL, ROUTES.PAYROLL.PAYSLIP],
    filterKey: 'employeeName',
    permission: [APP_PERMISSION.PAYROLL.TABLE_VIEW],
  },
};

/** The page behind each step; leave and notice are settled as expense entries. */
export const SETTLEMENT_STEP_PAGE: Record<ESettlementStep, EClearanceItem> = {
  [ESettlementStep.ASSETS]: EClearanceItem.ASSETS,
  [ESettlementStep.VEHICLES]: EClearanceItem.VEHICLES,
  [ESettlementStep.SITES]: EClearanceItem.SITES,
  [ESettlementStep.ATTENDANCE]: EClearanceItem.PENDING_ATTENDANCE,
  [ESettlementStep.LEAVE_APPROVAL]: EClearanceItem.PENDING_LEAVES,
  [ESettlementStep.LEAVE]: EClearanceItem.PENDING_EXPENSES,
  [ESettlementStep.NOTICE]: EClearanceItem.PENDING_EXPENSES,
  [ESettlementStep.EXPENSE]: EClearanceItem.PENDING_EXPENSES,
  [ESettlementStep.FUEL]: EClearanceItem.PENDING_FUEL,
  [ESettlementStep.SALARY]: EClearanceItem.UNPAID_PAYSLIPS,
};

/** Where the payslip of the last month stands, and what HR does next. */
export const SETTLEMENT_PAYSLIP_STATE: Record<ESettlementPayslipState, string> =
  {
    [ESettlementPayslipState.NOT_MADE]:
      'Make the payslip up to the last working day.',
    [ESettlementPayslipState.WRONG_DAYS]:
      'The payslip was made for another last working day. Cancel it in Payslips, then make it again here.',
    [ESettlementPayslipState.UNPAID]:
      'The payslip is made. Approve and pay it in Payslips.',
    [ESettlementPayslipState.PAID]: 'Paid through payroll.',
  };

/** What is wrong with a day that is not final. */
export const SETTLEMENT_DAY_STATE: Record<
  ESettlementDayState.PENDING | ESettlementDayState.MISSING,
  ISettlementStepStatus
> = {
  [ESettlementDayState.PENDING]: {
    label: 'Pending',
    tone: EJobApplicationStageTone.ACTION,
  },
  [ESettlementDayState.MISSING]: {
    label: 'Not marked',
    tone: EJobApplicationStageTone.FAILED,
  },
};

/** The pill on one row of a step. */
export const SETTLEMENT_ITEM_STATUS = {
  PENDING: SETTLEMENT_DAY_STATE[ESettlementDayState.PENDING],
  TO_ADD: { label: 'To be added', tone: EJobApplicationStageTone.ACTION },
  ADDED: { label: 'Added', tone: EJobApplicationStageTone.DONE },
  PAYSLIP: (label: string): ISettlementStepStatus => ({
    label,
    tone: EJobApplicationStageTone.ACTION,
  }),
} as const;

export const SETTLEMENT_PAGE_TEXT = {
  TITLE: 'Full and Final Settlement',
  CHECKLIST: 'Checklist',
  HISTORY: 'History',
  PROGRESS: (done: number, total: number) => `${done} of ${total} done`,
  RETRY: 'Try Again',
  LOAD_ERROR: 'The settlement could not be loaded.',
  LOAD_ERROR_HINT: 'Check the connection and try again.',
  CLOSED: 'Nothing is checked any more: this settlement is closed.',
  NO_VEHICLE: 'Vehicle not recorded',
  NOT_RECORDED: 'Not recorded',
  LEAVE_REQUEST: (category: string) => `${category} leave`,
  ENTRIES: {
    EMPTY: {
      [ESettlementLineKind.LEAVE]: 'No leave is left to pay.',
      [ESettlementLineKind.NOTICE]: 'No notice has to be deducted.',
      [ESettlementLineKind.SALARY_ADJUSTMENT]: '',
    },
    NOTICE_NOT_SERVED: (notice: string) => `Not served: ${notice}.`,
  },
  LEDGER: {
    [ESettlementLedger.EXPENSE]: {
      TOTAL: 'Expense total',
      EMPTY: 'Nothing is due on expenses.',
    },
    [ESettlementLedger.FUEL]: {
      TOTAL: 'Fuel total',
      EMPTY: 'Nothing is due on fuel.',
    },
  },
  MONEY: {
    NOTHING_DUE: 'Nothing due',
    NOTHING_TONE: 'text-content-secondary',
    WAITING: (amount: string) => `${amount} waiting for approval`,
    SETTLED: 'Settled, nothing is left to pay or receive',
  },
  MONTH_SALARY: {
    TITLE: (month: string) => `Salary of ${month}`,
    EMPTY: 'No salary is due for the last month.',
    PAY_DAYS: (pay: number, total: number) => `${pay} pay days of ${total}`,
    NOT_PAID: 'Payslip not paid yet',
  },
  /** Why something cannot be done yet. */
  BLOCKED: {
    STILL_WORKING: (day: string) =>
      `The last working day is ${day}. This can be done from that day on.`,
    FIRST: (steps: string) => `Finish ${steps} first.`,
    PENDING: 'Approve or reject what is waiting first.',
    ENTRIES: (labels: string) => `Add to the expense ledger first: ${labels}.`,
    PAYSLIP_MADE: 'The payslip is already made.',
    ALL_ADDED: 'Already added.',
    SETTLED: 'The balance is already 0.',
    OPEN: (steps: string) => `Finish these first: ${steps}.`,
  },
  READY: 'Everything is done. The settlement can be closed.',
} as const;

/** The steps settled on a ledger. */
export const SETTLEMENT_STEP_LEDGER: Partial<
  Record<ESettlementStep, ESettlementLedger>
> = {
  [ESettlementStep.EXPENSE]: ESettlementLedger.EXPENSE,
  [ESettlementStep.FUEL]: ESettlementLedger.FUEL,
};

/** The two sides of an amount, seen from the company. */
export const SETTLEMENT_MONEY_SIDE = {
  PAY: {
    title: FINAL_SETTLEMENT_TEXT.LINES.HR.PAY,
    icon: ICONS.COMMON.ARROW_UP,
    tone: 'text-amber-700',
  },
  RECEIVE: {
    title: FINAL_SETTLEMENT_TEXT.LINES.HR.RECOVER,
    icon: ICONS.COMMON.ARROW_DOWN,
    tone: 'text-green-700',
  },
} as const;

/** The round icon in front of a step. */
export const SETTLEMENT_STEP_MARKER = {
  DONE: { icon: ICONS.COMMON.CHECK_TICK, box: 'bg-green-100 text-green-700' },
  OPEN_BOX: 'bg-amber-100 text-amber-700',
  IDLE_BOX: 'bg-surface-100 text-content-secondary',
} as const;
