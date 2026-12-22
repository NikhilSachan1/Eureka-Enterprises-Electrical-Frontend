import { ICONS } from '@shared/constants';
import { IOptionDropdown } from '@shared/types';
import {
  EJobApplicationCardNoteTone,
  EJobApplicationStageTone,
} from '@features/recruitment-shared/types/recruitment-card.enum';
import { ESettlementLineKind } from '@features/final-settlement-management/types/final-settlement.enum';
import {
  EExitType,
  EResignationEventKind,
  EResignationNoticeSource,
  EResignationReason,
  EResignationReasonAction,
  EResignationStatus,
  EResignationTermsAction,
  EShortNoticeAction,
} from '../types/resignation.enum';
import { IResignationStatusStyle } from '../types/resignation.interface';

/** Same limits as the API. */
export const RESIGNATION_LIMITS = {
  NOTE_MAX_LENGTH: 2000,
  MAX_NOTICE_DAYS: 180,
  MAX_DAYS_AHEAD: 365,
  /** How far back HR can record a resignation, or the last day of a termination. */
  MAX_DAYS_BACK: 90,
} as const;

export const RESIGNATION_STATUS: Record<
  EResignationStatus,
  IResignationStatusStyle
> = {
  [EResignationStatus.SUBMITTED]: {
    label: 'Submitted',
    tone: EJobApplicationStageTone.ACTION,
  },
  [EResignationStatus.ACCEPTED]: {
    label: 'Accepted',
    tone: EJobApplicationStageTone.DONE,
  },
  [EResignationStatus.REJECTED]: {
    label: 'Rejected',
    tone: EJobApplicationStageTone.FAILED,
  },
  [EResignationStatus.WITHDRAWN]: {
    label: 'Withdrawn',
    tone: EJobApplicationStageTone.CANCELLED,
  },
  [EResignationStatus.CANCELLED]: {
    label: 'Cancelled',
    tone: EJobApplicationStageTone.CANCELLED,
  },
  [EResignationStatus.REJOINED]: {
    label: 'Rejoined',
    tone: EJobApplicationStageTone.INFO,
  },
};

/** A termination is accepted from the start; its status reads as this. */
export const TERMINATED_STATUS: IResignationStatusStyle = {
  label: 'Terminated',
  tone: EJobApplicationStageTone.FAILED,
};

export const EXIT_TYPE_LABELS: Record<EExitType, string> = {
  [EExitType.RESIGNATION]: 'Resignation',
  [EExitType.TERMINATION]: 'Termination',
};

export const EXIT_TYPE_OPTIONS: IOptionDropdown[] = Object.values(
  EExitType
).map(value => ({ label: EXIT_TYPE_LABELS[value], value }));

export const RESIGNATION_STATUS_OPTIONS: IOptionDropdown[] = Object.values(
  EResignationStatus
).map(value => ({ label: RESIGNATION_STATUS[value].label, value }));

export const RESIGNATION_REASON_LABELS: Record<EResignationReason, string> = {
  [EResignationReason.BETTER_OPPORTUNITY]: 'Better opportunity',
  [EResignationReason.PERSONAL]: 'Personal or family reasons',
  [EResignationReason.HEALTH]: 'Health',
  [EResignationReason.HIGHER_STUDIES]: 'Higher studies',
  [EResignationReason.RELOCATION]: 'Moving to another place',
  [EResignationReason.OTHER]: 'Other',
};

export const RESIGNATION_REASON_OPTIONS: IOptionDropdown[] = Object.values(
  EResignationReason
).map(value => ({ label: RESIGNATION_REASON_LABELS[value], value }));

export const SHORT_NOTICE_OPTIONS: IOptionDropdown[] = [
  {
    label: 'Deduct salary for these days in the final settlement',
    value: EShortNoticeAction.RECOVER,
  },
  { label: 'Waive them, deduct nothing', value: EShortNoticeAction.WAIVE },
];

export const RESIGNATION_EVENT: Record<
  EResignationEventKind,
  { label: string; icon: string; tone: EJobApplicationCardNoteTone }
> = {
  [EResignationEventKind.SUBMITTED]: {
    label: 'Resigned',
    icon: ICONS.ACTIONS.SEND,
    tone: EJobApplicationCardNoteTone.INFO,
  },
  [EResignationEventKind.RECORDED]: {
    label: 'Recorded by HR',
    icon: ICONS.ACTIONS.EDIT,
    tone: EJobApplicationCardNoteTone.INFO,
  },
  [EResignationEventKind.TERMINATED]: {
    label: 'Terminated',
    icon: ICONS.EMPLOYEE.TERMINATE,
    tone: EJobApplicationCardNoteTone.DANGER,
  },
  [EResignationEventKind.ACCEPTED]: {
    label: 'Accepted',
    icon: ICONS.ACTIONS.CHECK,
    tone: EJobApplicationCardNoteTone.SUCCESS,
  },
  [EResignationEventKind.REJECTED]: {
    label: 'Rejected',
    icon: ICONS.ACTIONS.TIMES,
    tone: EJobApplicationCardNoteTone.DANGER,
  },
  [EResignationEventKind.WITHDRAWN]: {
    label: 'Withdrawn',
    icon: ICONS.COMMON.UNDO,
    tone: EJobApplicationCardNoteTone.WARNING,
  },
  [EResignationEventKind.CHANGED]: {
    label: 'Exit details changed',
    icon: ICONS.ACTIONS.EDIT,
    tone: EJobApplicationCardNoteTone.WARNING,
  },
  [EResignationEventKind.CANCELLED]: {
    label: 'Cancelled',
    icon: ICONS.ACTIONS.BAN,
    tone: EJobApplicationCardNoteTone.DANGER,
  },
  [EResignationEventKind.REJOINED]: {
    label: 'Rejoined',
    icon: ICONS.COMMON.USER,
    tone: EJobApplicationCardNoteTone.INFO,
  },
};

/** The shorter notice applies: the employee is on probation. */
export const PROBATION_NOTICE_SOURCES: EResignationNoticeSource[] = [
  EResignationNoticeSource.OFFER_PROBATION,
  EResignationNoticeSource.DEFAULT_PROBATION,
];

export const RESIGNATION_TEXT = {
  LIST: {
    TITLE: 'Resignations and Terminations',
    SUBTITLE:
      'Accept a resignation to fix the last working day. The acceptance letter and the settlement draft are then made by themselves.',
    RECORD: 'Add Resignation',
    TERMINATE: 'Terminate Employee',
    DRAWER: 'Resignation',
    LAST_DAY_FIXED: 'Last working day',
    LAST_DAY_ASKED: 'Asked by the employee',
    ENDED_BY_COMPANY: 'Ended by the company',
    NOT_APPLICABLE: 'Not applicable',
  },
  /** Why a row action is disabled. */
  BLOCKED: {
    ALREADY: (status: string) =>
      `This resignation is already ${status.toLowerCase()}.`,
    NOT_ACCEPTED: 'Accept the resignation first.',
    LEFT: 'The employee has already left.',
    TERMINATION: 'This is a termination, there is nothing to decide.',
    SETTLED: 'The full and final settlement is already approved.',
    OWN: 'This is your own exit. Another person has to handle it.',
  },
  MINE: {
    TITLE: 'My Resignation',
    SUBTITLE: 'Resign, and see where your resignation stands.',
    PAST: 'Earlier records',
    LEAVING_TITLE: 'Your exit is already recorded',
    LEAVING_TEXT: 'Please talk to HR if you have a question about it.',
    NOTICE: 'Your notice period',
    NOTICE_TILL: (day: string) => `If you resign today, it ends on ${day}.`,
    NOTICE_PROBATION: 'You are on probation, so the probation notice applies.',
    LAST_DAY_HINT:
      'The end of your notice period, or an earlier day if you want to leave sooner.',
    NEXT: 'HR gets your resignation and decides on it. You can withdraw it until then.',
    HISTORY: 'History',
    DAYS_LEFT: (days: string) => `${days} left`,
    LAST_DAY_TODAY: 'Today is your last working day',
    LAST_DAY_OVER: 'Your last working day is over',
    RETURN: {
      TITLE: 'To return before you leave',
      EMPTY: 'You have nothing of the company to return.',
    },
    ENTRIES: {
      TITLE: 'Added to your full and final',
      HINT: 'Added to your expenses and settled with them.',
      RECEIVE: 'You receive',
      GIVE_BACK: 'You give back',
      ADDED: (by: string, at: string) => `Added by ${by}, ${at}`,
      /** Where the amount goes: green when the employee gets it. */
      RECEIVE_TONE: 'text-green-700',
      GIVE_BACK_TONE: 'text-amber-700',
      ICON: {
        [ESettlementLineKind.LEAVE]: ICONS.LEAVE.CALENDAR_PLUS,
        [ESettlementLineKind.NOTICE]: ICONS.COMMON.CLOCK,
        [ESettlementLineKind.SALARY_ADJUSTMENT]: ICONS.PAYROLL.WALLET,
      } as Readonly<Partial<Record<ESettlementLineKind, string>>>,
    },
    STEPS: {
      TITLE: 'What happens next',
      LIST: [
        {
          title: 'HR decides',
          text: 'You get a notification. Until then you can withdraw it.',
        },
        {
          title: 'Your last working day is fixed',
          text: 'You can open the acceptance letter here.',
        },
        {
          title: 'Full and final',
          text: 'What you have to return, and what HR adds to your expenses, shows here.',
        },
      ],
    },
    EARLY: (days: string, day: string) =>
      `This is ${days} before your notice period ends on ${day}. HR decides whether salary for these days is deducted.`,
  },
  CARD: {
    TITLE: 'Resignation',
    TERMINATION_TITLE: 'Termination',
    SUBMITTED_ON: (day: string) => `Submitted on ${day}`,
    TERMINATED_ON: (day: string) => `Recorded on ${day}`,
    REASON: 'Reason',
    NOTICE: 'Notice period',
    NOTICE_TILL: (days: string, day: string) => `${days}, till ${day}`,
    ASKED_DAY: 'Last day asked for',
    LAST_DAY: 'Last working day',
    UNSERVED: 'Notice not served',
    LETTER: 'Acceptance Letter',
    WITHDRAW: 'Withdraw',
    CHANGED_TO: (day: string) => `Last working day: ${day}`,
  },
  NOTICE: {
    SERVED: 'Fully served',
    NOT_SERVED: (days: string) => `${days} not served`,
    RECOVER: 'salary deducted',
    WAIVE: 'waived',
    UNDECIDED: 'HR decides on it',
    NONE: 'No notice period',
  },
  TERMS: {
    FULL: 'The notice period is fully served.',
    SHORT: (days: string, day: string) =>
      `${days} of notice will not be served (it ends on ${day}).`,
    LAST_DAY: 'Last Working Day',
    NOTICE_DAYS: 'Notice Period (days)',
    SHORT_ACTION: 'Notice Days Not Served',
    MESSAGE: 'Message to the Employee',
    CHANGE_REASON: 'Reason for the Change',
    NOTE_HINT: 'The employee sees this.',
    SHORT_REQUIRED:
      'Choose whether to deduct or waive the notice days not served.',
  },
  EXIT: {
    EMPLOYEE: 'Employee',
    NO_EMPLOYEE: 'No active employee found.',
    REASON: 'Reason',
    SUBMITTED_ON: 'Resigned On',
    SUBMITTED_HINT: 'The notice period counts from this day.',
    ASKED_DAY: 'Last Day Asked For (optional)',
    ASKED_HINT: 'Leave empty for the end of the notice period.',
    NOTE: 'Note',
    NOTE_HINT: 'For example how the employee resigned. The employee sees this.',
    LAST_DAY: 'Last Working Day',
    TERMINATION_REASON: 'Reason for Termination',
  },
  LETTER: {
    FILE: 'Resignation acceptance letter.pdf',
  },
} as const;

export const RESIGNATION_LOADING = {
  LOAD: { title: 'Loading', message: 'Fetching your resignation…' },
  LETTER: { title: 'Opening letter', message: 'Preparing the letter…' },
  SUBMIT: { title: 'Submitting', message: 'Sending your resignation to HR…' },
  RECORD: { title: 'Saving', message: 'Recording the resignation…' },
  TERMINATE: {
    title: 'Terminating',
    message: 'Recording the exit and calculating the settlement…',
  },
  TERMS: {
    [EResignationTermsAction.ACCEPT]: {
      title: 'Accepting',
      message: 'Accepting the resignation…',
    },
    [EResignationTermsAction.CHANGE]: {
      title: 'Saving',
      message: 'Saving the exit details…',
    },
  },
  REASON: {
    [EResignationReasonAction.REJECT]: {
      title: 'Rejecting',
      message: 'Rejecting the resignation…',
    },
    [EResignationReasonAction.CANCEL]: {
      title: 'Cancelling',
      message: 'Cancelling the resignation…',
    },
    [EResignationReasonAction.WITHDRAW]: {
      title: 'Withdrawing',
      message: 'Withdrawing your resignation…',
    },
  },
} as const;
