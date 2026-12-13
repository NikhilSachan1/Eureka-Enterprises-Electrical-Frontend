import { ICONS } from '@shared/constants';
import { EButtonActionType, EButtonSeverity } from '@shared/types';
import { EJoiningStatus } from '@features/recruitment-shared/types/candidate-joining.enum';
import { EJobApplicationJoiningAction } from '../types/job-application.enum';
import { EJobApplicationStageTone } from '@features/recruitment-shared/types/recruitment-card.enum';
import { IJobApplicationJoiningActionButton } from '../types/job-application-joining.interface';

/** Same limits as the API. */
export const JOB_APPLICATION_JOINING_LIMITS = {
  NOTE_MAX_LENGTH: 2000,
} as const;

export const JOB_APPLICATION_JOINING_ACTION_BUTTONS: Record<
  EJobApplicationJoiningAction,
  IJobApplicationJoiningActionButton
> = {
  [EJobApplicationJoiningAction.PREVIEW]: {
    action: EJobApplicationJoiningAction.PREVIEW,
    label: 'Preview Letter',
    icon: ICONS.ACTIONS.EYE,
    severity: EButtonSeverity.INFO,
  },
  [EJobApplicationJoiningAction.SEND]: {
    action: EJobApplicationJoiningAction.SEND,
    label: 'Release Appointment Letter',
    icon: ICONS.ACTIONS.SEND,
    severity: EButtonSeverity.PRIMARY,
  },
  [EJobApplicationJoiningAction.VIEW]: {
    action: EJobApplicationJoiningAction.VIEW,
    label: 'View Letter',
    icon: ICONS.ACTIONS.EYE,
    severity: EButtonSeverity.INFO,
  },
  [EJobApplicationJoiningAction.MARK_JOINED]: {
    action: EJobApplicationJoiningAction.MARK_JOINED,
    label: 'Mark as Joined',
    icon: ICONS.ACTIONS.CHECK,
    severity: EButtonSeverity.PRIMARY,
  },
};

/** Dialog colour and icon per action (the shared dialog reads them from the button type). */
export const JOB_APPLICATION_JOINING_DIALOG_TYPE: Record<
  EJobApplicationJoiningAction,
  EButtonActionType
> = {
  [EJobApplicationJoiningAction.PREVIEW]: EButtonActionType.VIEW,
  [EJobApplicationJoiningAction.SEND]: EButtonActionType.ADD,
  [EJobApplicationJoiningAction.VIEW]: EButtonActionType.VIEW,
  [EJobApplicationJoiningAction.MARK_JOINED]: EButtonActionType.APPROVE,
};

/** A letter's pill on HR's card and stage tile. */
export const JOB_APPLICATION_JOINING_STATUS: Record<
  EJoiningStatus,
  { label: string; tone: EJobApplicationStageTone }
> = {
  [EJoiningStatus.SENT]: {
    label: 'Awaiting candidate',
    tone: EJobApplicationStageTone.WAITING,
  },
  [EJoiningStatus.ACCEPTED]: {
    label: 'Accepted',
    tone: EJobApplicationStageTone.WAITING,
  },
  [EJoiningStatus.JOINED]: {
    label: 'Joined',
    tone: EJobApplicationStageTone.DONE,
  },
  [EJoiningStatus.CANCELLED]: {
    label: 'Cancelled',
    tone: EJobApplicationStageTone.CANCELLED,
  },
};

/** The joining panel on the application page. */
export const JOB_APPLICATION_JOINING_MESSAGES = {
  CARD_TITLE: 'Appointment Letter',
  /** "EE/AL/2026/3F2A91C0 · Issue 2" */
  SUBTITLE: (ref: string, issue: number) =>
    issue > 1 ? `${ref} · Issue ${issue}` : ref,
  NO_LETTER: 'No appointment letter yet',
  NOT_READY:
    'The appointment letter can be released once the candidate accepts the offer, on the joining day.',
  READY: (joiningOn: string) =>
    `The candidate accepted the offer and joins on ${joiningOn}. Preview the appointment letter, then release it.`,
  SEND_LOCKED: (joiningOn: string) =>
    `The candidate accepted the offer. The appointment letter can be released on the joining day, ${joiningOn}. You can preview it now.`,
  MARK_JOINED_LOCKED: (joiningOn: string) =>
    `Available from ${joiningOn}, the joining date.`,
  LETTER_FILE: (ref: string) => `Appointment letter ${ref}.pdf`,
  DRAFT_FILE: 'Appointment letter (draft).pdf',
  HINT: {
    SEND_NOTE:
      'Optional. Shown to the candidate with the letter, e.g. what to bring on the first day.',
    JOINED_NOTE: 'Optional. Saved in the history.',
  },
  NEXT_CODE: (code: string) => `Employee code ${code}`,
  NEXT_CODE_HINT:
    'The next free code right now. The code is given when you confirm: if someone adds an employee first, this one gets the code after it.',
  JOINS_AS: 'Joins as',
  JOINS_AS_HINT:
    "From the job's employment type and the offer's probation. Saved on the employee record.",
  LOADING: {
    SEND: { title: 'Releasing', message: 'Releasing the appointment letter…' },
    JOINED: {
      title: 'Creating employee',
      message: 'Marking the joining and creating the employee…',
    },
    LETTER: { title: 'Opening', message: 'Preparing the appointment letter…' },
    PANEL: { title: 'Checking', message: 'Getting the next employee code…' },
  },
  ERROR: {
    LOAD: 'Could not load the appointment letter.',
    LETTER: 'Could not open the appointment letter.',
  },
} as const;
