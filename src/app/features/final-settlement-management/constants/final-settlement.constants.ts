import { ICONS } from '@shared/constants';
import { IOptionDropdown } from '@shared/types';
import {
  EJobApplicationCardNoteTone,
  EJobApplicationStageTone,
} from '@features/recruitment-shared/types/recruitment-card.enum';
import {
  EFinalSettlementAction,
  EFinalSettlementEventKind,
  EFinalSettlementStatus,
  ESettlementDocument,
  ESettlementLedger,
  ESettlementLineKind,
} from '../types/final-settlement.enum';
import {
  IFinalSettlementEventStyle,
  IFinalSettlementStatusStyle,
  TSettlementEntryKind,
  TSettlementNoteAction,
} from '../types/final-settlement.interface';

/** Same limits as the API. */
export const FINAL_SETTLEMENT_LIMITS = {
  NOTE_MAX_LENGTH: 2000,
} as const;

export const FINAL_SETTLEMENT_STATUS: Record<
  EFinalSettlementStatus,
  IFinalSettlementStatusStyle
> = {
  [EFinalSettlementStatus.DRAFT]: {
    label: 'Draft',
    tone: EJobApplicationStageTone.ACTION,
  },
  [EFinalSettlementStatus.CLOSED]: {
    label: 'Closed',
    tone: EJobApplicationStageTone.DONE,
  },
  [EFinalSettlementStatus.CANCELLED]: {
    label: 'Cancelled',
    tone: EJobApplicationStageTone.CANCELLED,
  },
};

export const FINAL_SETTLEMENT_STATUS_OPTIONS: IOptionDropdown[] = Object.values(
  EFinalSettlementStatus
).map(value => ({ label: FINAL_SETTLEMENT_STATUS[value].label, value }));

export const FINAL_SETTLEMENT_EVENT: Record<
  EFinalSettlementEventKind,
  IFinalSettlementEventStyle
> = {
  [EFinalSettlementEventKind.STARTED]: {
    label: 'Started',
    icon: ICONS.COMMON.FILE,
    tone: EJobApplicationCardNoteTone.INFO,
  },
  [EFinalSettlementEventKind.RECALCULATED]: {
    label: 'Calculated again',
    icon: ICONS.COMMON.REFRESH,
    tone: EJobApplicationCardNoteTone.WARNING,
  },
  [EFinalSettlementEventKind.PAYSLIP_MADE]: {
    label: 'Payslip made',
    icon: ICONS.PAYROLL.WALLET,
    tone: EJobApplicationCardNoteTone.INFO,
  },
  [EFinalSettlementEventKind.ADDED_TO_EXPENSE]: {
    label: 'Added to expenses',
    icon: ICONS.EXPENSE.MONEY,
    tone: EJobApplicationCardNoteTone.INFO,
  },
  [EFinalSettlementEventKind.EXPENSE_SETTLED]: {
    label: 'Expenses settled',
    icon: ICONS.PAYROLL.PAID,
    tone: EJobApplicationCardNoteTone.SUCCESS,
  },
  [EFinalSettlementEventKind.FUEL_SETTLED]: {
    label: 'Fuel settled',
    icon: ICONS.PAYROLL.PAID,
    tone: EJobApplicationCardNoteTone.SUCCESS,
  },
  [EFinalSettlementEventKind.ENTRY_REJECTED]: {
    label: 'Entry rejected',
    icon: ICONS.ACTIONS.BAN,
    tone: EJobApplicationCardNoteTone.DANGER,
  },
  [EFinalSettlementEventKind.CLOSED]: {
    label: 'Closed',
    icon: ICONS.ACTIONS.CHECK,
    tone: EJobApplicationCardNoteTone.SUCCESS,
  },
  [EFinalSettlementEventKind.CANCELLED]: {
    label: 'Cancelled',
    icon: ICONS.ACTIONS.BAN,
    tone: EJobApplicationCardNoteTone.DANGER,
  },
};

/** The ledger each payment brings to 0. */
export const SETTLEMENT_ACTION_LEDGER: Partial<
  Record<EFinalSettlementAction, ESettlementLedger>
> = {
  [EFinalSettlementAction.SETTLE_EXPENSE]: ESettlementLedger.EXPENSE,
  [EFinalSettlementAction.SETTLE_FUEL]: ESettlementLedger.FUEL,
};

/** What each button puts on the expense ledger. */
export const SETTLEMENT_ENTRY_ACTION: Record<
  TSettlementEntryKind,
  TSettlementNoteAction
> = {
  [ESettlementLineKind.LEAVE]: EFinalSettlementAction.ADD_LEAVE,
  [ESettlementLineKind.NOTICE]: EFinalSettlementAction.ADD_NOTICE,
  [ESettlementLineKind.SALARY_ADJUSTMENT]:
    EFinalSettlementAction.ADD_SALARY_ADJUSTMENT,
};

const ADDING = {
  title: 'Adding',
  message: 'Adding the amount to the expense ledger…',
} as const;

export const SETTLEMENT_DOCUMENT_FILES: Record<ESettlementDocument, string> = {
  [ESettlementDocument.RELIEVING_LETTER]: 'Relieving letter.pdf',
};

export const FINAL_SETTLEMENT_TEXT = {
  LIST: {
    TITLE: 'Full and Final Settlement',
    SUBTITLE:
      'A draft starts by itself when a resignation is accepted or an employee is terminated. Settle each amount on its page from the last working day on, then close it.',
    START: 'Start Settlement',
    TO_PAY: 'To the employee',
    TO_RECOVER: 'From the employee',
  },
  /** Why a row action is disabled. */
  BLOCKED: {
    ALREADY: (status: string) =>
      `This settlement is already ${status.toLowerCase()}.`,
    HAS_ENTRIES: 'Some amounts are already settled, so it cannot be cancelled.',
    OWN: 'This is your own settlement. Another person has to handle it.',
  },
  CARD: {
    EXIT: 'Exit',
    LAST_DAY: 'Last working day',
    JOINED: 'Date of joining',
    NOTICE: 'Notice not served',
    NOTICE_RECOVERED: 'salary deducted',
    NOTICE_WAIVED: 'waived',
    CLOSED: 'Closed on',
    TERMINATION_REASON: 'Reason for termination',
  },
  LINES: {
    HR: { PAY: 'Company pays', RECOVER: 'Company receives' },
  },
  DOCUMENTS: {
    RELIEVING_LETTER: 'Relieving Letter',
  },
  FORM: {
    EMPLOYEE: 'Employee',
    NO_LEAVING: 'No employee is waiting for a settlement.',
    CANCEL_REASON: 'Reason',
    NOTE: 'Note (optional)',
    PAID_FROM: 'Paid From Bank',
    RECEIVED_IN: 'Received In Bank',
    PAID_ON: 'Paid On',
    RECEIVED_ON: 'Received On',
  },
} as const;

export const FINAL_SETTLEMENT_LOADING = {
  DOCUMENT: { title: 'Opening document', message: 'Preparing the PDF…' },
  START: { title: 'Starting', message: 'Calculating the settlement…' },
  SETTLE: { title: 'Settling', message: 'Settling the ledger…' },
  ACTION: {
    [EFinalSettlementAction.PAYSLIP]: {
      title: 'Making the payslip',
      message: 'Calculating the last salary…',
    },
    [EFinalSettlementAction.ADD_LEAVE]: ADDING,
    [EFinalSettlementAction.ADD_NOTICE]: ADDING,
    [EFinalSettlementAction.ADD_SALARY_ADJUSTMENT]: ADDING,
    [EFinalSettlementAction.CLOSE]: {
      title: 'Closing',
      message: 'Closing the settlement…',
    },
    [EFinalSettlementAction.CANCEL]: {
      title: 'Cancelling',
      message: 'Cancelling the settlement…',
    },
  },
} as const;
