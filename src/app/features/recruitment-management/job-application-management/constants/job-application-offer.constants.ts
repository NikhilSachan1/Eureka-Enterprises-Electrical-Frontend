import { ICONS } from '@shared/constants';
import { EButtonActionType, EButtonSeverity } from '@shared/types';
import { EJobApplicationOfferAction } from '../types/job-application.enum';
import { IJobApplicationOfferActionButton } from '../types/job-application-offer.interface';

/** Same limits as the API. */
export const JOB_APPLICATION_OFFER_LIMITS = {
  NOTE_MAX_LENGTH: 2000,
  DESIGNATION_MAX_LENGTH: 150,
  LOCATION_MAX_LENGTH: 255,
  MAX_PROBATION_MONTHS: 24,
  MAX_NOTICE_DAYS: 180,
  /** How long an offer can stay open. */
  MAX_VALID_DAYS: 60,
  MAX_MONTHLY_AMOUNT: 10_000_000,
} as const;

/** What a new offer starts with. */
export const JOB_APPLICATION_OFFER_DEFAULTS = {
  VALID_DAYS: 7,
  NOTICE_DAYS: 30,
  PROBATION_MONTHS: 6,
  PROBATION_NOTICE_DAYS: 15,
} as const;

/** Step numbers of the offer page. */
export const JOB_APPLICATION_OFFER_STEP = {
  ROLE: 1,
  SALARY: 2,
  PROBATION: 3,
  SEND: 4,
} as const;

/** Query param on the offer page that names the version being revised. */
export const JOB_APPLICATION_OFFER_REVISE_PARAM = 'revise';

export const JOB_APPLICATION_OFFER_ACTION_BUTTONS: Record<
  EJobApplicationOfferAction,
  IJobApplicationOfferActionButton
> = {
  [EJobApplicationOfferAction.SEND]: {
    action: EJobApplicationOfferAction.SEND,
    label: 'Send Offer',
    icon: ICONS.ACTIONS.SEND,
    severity: EButtonSeverity.PRIMARY,
  },
  [EJobApplicationOfferAction.REVISE]: {
    action: EJobApplicationOfferAction.REVISE,
    label: 'Revise Offer',
    icon: ICONS.ACTIONS.EDIT,
    severity: EButtonSeverity.PRIMARY,
  },
  [EJobApplicationOfferAction.KEEP]: {
    action: EJobApplicationOfferAction.KEEP,
    label: 'Keep As It Is',
    icon: ICONS.ACTIONS.CHECK,
    severity: EButtonSeverity.SUCCESS,
  },
  [EJobApplicationOfferAction.WITHDRAW]: {
    action: EJobApplicationOfferAction.WITHDRAW,
    label: 'Withdraw',
    icon: ICONS.ACTIONS.BAN,
    severity: EButtonSeverity.DANGER,
  },
  [EJobApplicationOfferAction.AMEND]: {
    action: EJobApplicationOfferAction.AMEND,
    label: 'Change Terms',
    icon: ICONS.ACTIONS.EDIT,
    severity: EButtonSeverity.WARNING,
  },
};

/** Dialog colour and icon per action (the shared dialog reads them from the button type). */
export const JOB_APPLICATION_OFFER_DIALOG_TYPE: Record<
  EJobApplicationOfferAction,
  EButtonActionType
> = {
  [EJobApplicationOfferAction.SEND]: EButtonActionType.ADD,
  [EJobApplicationOfferAction.REVISE]: EButtonActionType.EDIT,
  [EJobApplicationOfferAction.KEEP]: EButtonActionType.CHANGE_STATUS,
  [EJobApplicationOfferAction.WITHDRAW]: EButtonActionType.CANCEL,
  [EJobApplicationOfferAction.AMEND]: EButtonActionType.EDIT,
};

/** Opens one version's full letter in a drawer. */
export const JOB_APPLICATION_OFFER_VIEW_BUTTON = {
  actionType: EButtonActionType.VIEW,
  label: 'Salary Breakup',
  icon: ICONS.ACTIONS.EYE,
  severity: EButtonSeverity.INFO,
} as const;

/** Opens the offer letter PDF of a version. */
export const JOB_APPLICATION_OFFER_LETTER_BUTTON = {
  actionType: EButtonActionType.VIEW,
  label: 'Offer Letter',
  icon: 'pi pi-file-pdf',
  severity: EButtonSeverity.PRIMARY,
} as const;

/** The offers panel on the application page. */
export const JOB_APPLICATION_OFFER_MESSAGES = {
  LETTER_FILE: (version: number) => `Offer letter v${version}.pdf`,
  LETTER_LOADING: { title: 'Opening', message: 'Preparing the offer letter…' },
  LETTER_ERROR: 'Could not open the offer letter.',
  SECTION_TITLE: 'Offer',
  NO_OFFER: 'No offer sent yet.',
  NOT_READY:
    'An offer can be sent once the latest interview round is passed, or the interviews are skipped.',
  VERSION: (n: number) => `Version ${n}`,
  /** The card title: "Offer v2". */
  CARD_TITLE: (version: number) => `Offer v${version}`,
  LATEST: 'Latest',
  /** The divider above older versions. */
  EARLIER: (count: number) =>
    `Earlier version${count === 1 ? '' : 's'} (${count})`,
  /** Beside the gross of a revised version. */
  GROSS_CHANGE: (change: string, version: number) => `${change} vs v${version}`,
  SUBTITLE: (version: number, sent: string) => `Version ${version} · ${sent}`,
  PER_MONTH: (amount: string) => `${amount} / month`,
  DATES: (joining: string, replyBy: string) =>
    `Joining ${joining} · Valid till ${replyBy}`,
  DRAWER_HEADER: (version: number) => `Offer v${version} · salary breakup`,
  DRAWER_SUBTITLE: (candidate: string) =>
    `${candidate}: monthly and yearly, as Annexure A of the letter shows it.`,
  /** Headings inside the structure drawer. */
  DRAWER: {
    EARNINGS: 'Earnings',
    DEDUCTIONS: 'Deductions',
    EMPLOYER: 'Paid by the company on top',
    COMPONENT: 'Component',
    MONTHLY: 'Monthly',
    ANNUAL: 'Yearly',
  },
  CANDIDATE_ASKS: 'Candidate asks for',
  EXPIRED_HINT:
    'The offer has expired without a reply. Send a revised offer with a new date, or withdraw it.',
  HINT: {
    KEEP: 'Required. The candidate sees this reply; the offer goes back to them unchanged.',
    WITHDRAW:
      'Required. The candidate sees the reason; the application goes back to Interview.',
    AMEND_REASON:
      'Required. Saved in the history and shown to the candidate with the changes.',
  },
  /** The change-terms dialog. */
  AMEND: {
    SALARY_NOTE:
      'Salary cannot be changed here. For a different salary, withdraw this offer and send a new one.',
    PROBATION_MONTHS: 'Give the probation period in months.',
  },
  LOADING: {
    KEEP: { title: 'Replying', message: 'Sending your reply…' },
    WITHDRAW: { title: 'Withdrawing', message: 'Withdrawing the offer…' },
    AMEND: { title: 'Saving', message: 'Saving the new terms…' },
  },
  ERROR: {
    LOAD: 'Could not load the offers.',
  },
} as const;

/** The send / revise offer page. */
export const JOB_APPLICATION_OFFER_PAGE_TEXT = {
  SEND_TITLE: 'Send Offer',
  REVISE_TITLE: (version: number) => `Revise Offer (version ${version})`,
  SUBTITLE:
    'The candidate sees these terms and the salary breakup on their careers page, and can accept, decline or ask for changes.',
  /** The candidate card on top of the page. */
  CANDIDATE: {
    OFFER_FOR: 'Offer for',
    REVISING: (version: number) => `Revising version ${version}`,
    NEW_OFFER: 'New offer',
  },
  /** The steps of the offer page. */
  STEP: {
    ROLE: 'Role & dates',
    SALARY: 'Salary',
    PROBATION: 'Probation & notice',
    SEND: 'Review & send',
  },
  SUMMARY_TITLE: 'What the candidate will get',
  SUMMARY: {
    DESIGNATION: 'Designation',
    LOCATION: 'Work location',
    JOINING: 'Joining',
    REPLY_BY: 'Valid till',
    GROSS: 'Gross / month',
    PROBATION: 'Probation',
    NOTICE: 'Notice period',
  },
  SUMMARY_VALUE: {
    EMPTY: '—',
    NO_PROBATION: 'None',
    MONTHS: (months: number) => `${months} month${months === 1 ? '' : 's'}`,
    DAYS: (days: number) => `${days} day${days === 1 ? '' : 's'}`,
  },
  COUNTER_TITLE: 'What the candidate asked for',
  SUBMIT_SEND: 'Send Offer',
  SUBMIT_REVISE: 'Send Revised Offer',
  HINT: {
    VALID_UNTIL: (days: number) =>
      `The candidate can accept until this day; after it the offer expires. At most ${days} days from today, and not after the joining date.`,
    PROBATION_NOTICE: 'Notice period while on probation.',
    NOTICE: 'Notice period once confirmed.',
    NOTE_SEND:
      'Optional. A one-time personal message sent with this offer, shown in its discussion; it is not part of the terms.',
    NOTE_REVISE:
      'Optional. Say what changed in this version; shown in the discussion, not part of the terms.',
  },
  LOADING: {
    SEND: { title: 'Sending', message: 'Sending the offer…' },
    REVISE: { title: 'Sending', message: 'Sending the revised offer…' },
  },
  ERROR: {
    LOAD: 'Could not load the application.',
    NOT_OPEN: 'This offer can no longer be revised.',
    VALID_AFTER_JOINING:
      'The offer must be valid till a day on or before the joining date.',
    PROBATION: 'Give the probation period in months.',
    GROSS: 'Give the monthly gross salary.',
  },
  RETRY: 'Try again',
} as const;
