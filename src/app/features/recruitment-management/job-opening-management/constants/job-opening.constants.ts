import { JOB_OPENING_STATUS_DATA } from '@shared/config/static-data.config';
import { toLabelMap } from '@shared/utility';
import { EJobOpeningStatus } from '../types/job-opening.enum';

/** Status labels come from static-data.config: the backend rules depend on these exact values. */
export const JOB_OPENING_STATUS_LABELS = toLabelMap<EJobOpeningStatus>(
  JOB_OPENING_STATUS_DATA
);

/** Common skills HR can tap to add to a job's skills. */
export const JOB_SKILL_SUGGESTIONS: string[] = [
  'Transformer testing',
  'Relay testing',
  'Substation commissioning',
  'HT / LT panels',
  'AutoCAD',
  'MS Excel',
];

/**
 * The one move the "change status" action makes: publish a draft, close an open job,
 * reopen a closed one. The backend never lets a closed job go back to draft.
 */
export const JOB_OPENING_NEXT_STATUS: Record<
  EJobOpeningStatus,
  EJobOpeningStatus
> = {
  [EJobOpeningStatus.DRAFT]: EJobOpeningStatus.OPEN,
  [EJobOpeningStatus.OPEN]: EJobOpeningStatus.CLOSED,
  [EJobOpeningStatus.CLOSED]: EJobOpeningStatus.OPEN,
};

export const JOB_OPENING_STATUS_ACTION_LABELS: Record<
  EJobOpeningStatus,
  string
> = {
  [EJobOpeningStatus.DRAFT]: 'Publish',
  [EJobOpeningStatus.OPEN]: 'Close',
  [EJobOpeningStatus.CLOSED]: 'Reopen',
};

/** Custom template keys in the job opening detail drawer. */
export const JOB_OPENING_DETAIL_TEMPLATES = {
  TEXT: 'jobOpeningText',
  CHIPS: 'jobOpeningChips',
} as const;
