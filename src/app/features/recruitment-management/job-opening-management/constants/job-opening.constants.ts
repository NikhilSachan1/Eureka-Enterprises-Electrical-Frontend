import { IOptionDropdown } from '@shared/types';
import {
  EJobEmploymentType,
  EJobOpeningStatus,
} from '../types/job-opening.enum';

export const JOB_OPENING_STATUS_LABELS: Record<EJobOpeningStatus, string> = {
  [EJobOpeningStatus.DRAFT]: 'Draft',
  [EJobOpeningStatus.OPEN]: 'Open',
  [EJobOpeningStatus.CLOSED]: 'Closed',
};

export const JOB_EMPLOYMENT_TYPE_LABELS: Record<EJobEmploymentType, string> = {
  [EJobEmploymentType.FULL_TIME]: 'Full Time',
  [EJobEmploymentType.CONTRACT]: 'Contract',
  [EJobEmploymentType.INTERNSHIP]: 'Internship',
  [EJobEmploymentType.APPRENTICESHIP]: 'Apprenticeship',
};

export const JOB_OPENING_STATUS_OPTIONS: IOptionDropdown[] = Object.values(
  EJobOpeningStatus
).map(value => ({ label: JOB_OPENING_STATUS_LABELS[value], value }));

export const JOB_EMPLOYMENT_TYPE_OPTIONS: IOptionDropdown[] = Object.values(
  EJobEmploymentType
).map(value => ({ label: JOB_EMPLOYMENT_TYPE_LABELS[value], value }));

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
