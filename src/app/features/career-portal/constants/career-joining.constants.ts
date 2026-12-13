import {
  EJoiningEventKind,
  EJoiningStatus,
} from '../types/candidate-joining.enum';

/** The appointment letter on My applications: its status, steps and PDF. */
export const CAREER_JOINING_TEXT = {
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
    [EJoiningEventKind.SENT]: 'Appointment letter released',
    [EJoiningEventKind.ACCEPTED]: 'Appointment letter accepted',
    [EJoiningEventKind.REISSUED]: 'Appointment letter issued again',
    [EJoiningEventKind.JOINED]: 'Joined',
    [EJoiningEventKind.CANCELLED]: 'Appointment letter cancelled',
  } as Record<EJoiningEventKind, string>,
  LOADING_LETTER: {
    title: 'Opening',
    message: 'Preparing your appointment letter…',
  },
  LETTER_ERROR: 'We could not open the appointment letter. Please try again.',
  /** The letter's name in the gallery. */
  LETTER_FILE: (designation: string) =>
    `Appointment letter - ${designation}.pdf`,
} as const;
