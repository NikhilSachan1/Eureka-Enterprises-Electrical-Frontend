import {
  EJoiningEventKind,
  EJoiningStatus,
} from '../types/candidate-joining.enum';

/** The joining letter card on the candidate's offer page. */
export const CAREER_JOINING_TEXT = {
  TITLE: 'Joining letter',
  WAITING: 'HR will send your joining letter here.',
  REF: 'Reference',
  ISSUED: 'Issued on',
  JOINING: 'Joining on',
  ACCEPTED_ON: 'Accepted on',
  EMPLOYEE_ID: 'Employee code',
  VIEW: 'View letter',
  ACCEPT: 'Accept joining letter',
  ACCEPT_HINT:
    'Read the letter and its salary annexure, then accept it here. HR confirms your joining on the day you report.',
  JOINED_HINT:
    'Welcome aboard! Sign in to the employee portal with the same email and password you use here.',
  REISSUED: (issue: number) =>
    `The terms changed, so this is issue ${issue} of your letter. Please read it again and accept it.`,
  STATUS: {
    [EJoiningStatus.SENT]: {
      label: 'Waiting for you',
      tone: 'border-amber-200 bg-amber-50 text-amber-800',
    },
    [EJoiningStatus.ACCEPTED]: {
      label: 'Accepted',
      tone: 'border-green-200 bg-green-50 text-green-700',
    },
    [EJoiningStatus.JOINED]: {
      label: 'Joined',
      tone: 'border-green-200 bg-green-50 text-green-700',
    },
    [EJoiningStatus.CANCELLED]: {
      label: 'Cancelled',
      tone: 'border-border bg-surface-50 text-content-secondary',
    },
  } as Record<EJoiningStatus, { label: string; tone: string }>,
  EVENT: {
    [EJoiningEventKind.SENT]: 'Joining letter sent',
    [EJoiningEventKind.ACCEPTED]: 'Joining letter accepted',
    [EJoiningEventKind.REISSUED]: 'Joining letter issued again',
    [EJoiningEventKind.JOINED]: 'Joined',
    [EJoiningEventKind.CANCELLED]: 'Joining letter cancelled',
  } as Record<EJoiningEventKind, string>,
  BY: (name: string, at: string) => `by ${name} · ${at}`,
  LOADING_LETTER: {
    title: 'Opening',
    message: 'Preparing your joining letter…',
  },
  LETTER_ERROR: 'We could not open the joining letter. Please try again.',
  /** The letter's name in the gallery. */
  LETTER_FILE: (ref: string) => `Joining letter ${ref}.pdf`,
} as const;
