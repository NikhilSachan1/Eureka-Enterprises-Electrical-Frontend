import { EJobApplicationStageTone } from '@features/recruitment-shared/types/recruitment-card.enum';

/** The Employment History tab of an employee's profile. */
export const EMPLOYMENT_HISTORY_TEXT = {
  TAB: 'History',
  TITLE: 'Employment History',
  HINT: 'Every time this employee worked here, the latest first.',
  ERROR: 'Could not load the employment history.',
  JOINED: (day: string) => `Joined ${day}`,
  LEFT: (day: string) => `Left ${day}`,
  LAST_DAY: (day: string) => `Last working day ${day}`,
  NO_JOINING_DATE: 'Joining date not recorded',
  EXIT: (type: string, day: string, status: string) =>
    `${type} on ${day} · ${status}`,
  SETTLEMENT: (status: string) => `Full and final: ${status}`,
  SETTLEMENT_CLOSED: (at: string) => `Full and final closed ${at}`,
  REJOINED: (day: string) => `Rejoined on ${day}`,
  REJOINED_BY: (name: string, at: string) => `by ${name}, ${at}`,
  OPEN_SETTLEMENT: 'Open Full and Final',
  STATE: {
    WORKING: { label: 'Working', tone: EJobApplicationStageTone.DONE },
    LEAVING: { label: 'Leaving', tone: EJobApplicationStageTone.ACTION },
    LEFT: { label: 'Left', tone: EJobApplicationStageTone.CANCELLED },
  },
} as const;
