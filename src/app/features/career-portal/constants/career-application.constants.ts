import {
  ECandidateApplicationStatus,
  ECareerApplicationFilter,
} from '@features/recruitment-shared/types/candidate-application.enum';
import {
  ICareerApplicationFilterTab,
  ICareerApplicationStatusMeta,
} from '../types/candidate.interface';

/** How many applications the careers home lists. */
export const CAREER_HOME_APPLICATIONS_COUNT = 3;

export const CAREER_APPLICATION_STATUS_META: Record<
  ECandidateApplicationStatus,
  ICareerApplicationStatusMeta
> = {
  [ECandidateApplicationStatus.APPLIED]: {
    label: 'Applied',
    description: 'HR will look at your profile soon.',
    icon: 'pi pi-send',
    tone: 'bg-sky-50 text-sky-700',
    isActive: true,
  },
  [ECandidateApplicationStatus.IN_REVIEW]: {
    label: 'In review',
    description: 'HR is going through your profile.',
    icon: 'pi pi-eye',
    tone: 'bg-amber-50 text-amber-700',
    isActive: true,
  },
  [ECandidateApplicationStatus.SHORTLISTED]: {
    label: 'Shortlisted',
    description: 'You are on the shortlist. Next comes the test or interview.',
    icon: 'pi pi-star',
    tone: 'bg-indigo-50 text-indigo-700',
    isActive: true,
  },
  [ECandidateApplicationStatus.INTERVIEW]: {
    label: 'Interview',
    description: 'Your interview is being arranged. Watch your email.',
    icon: 'pi pi-calendar',
    tone: 'bg-violet-50 text-violet-700',
    isActive: true,
  },
  [ECandidateApplicationStatus.OFFERED]: {
    label: 'Offer',
    description: 'You have an offer. HR will share the details.',
    icon: 'pi pi-gift',
    tone: 'bg-emerald-50 text-emerald-700',
    isActive: true,
  },
  [ECandidateApplicationStatus.HIRED]: {
    label: 'Hired',
    description: 'Welcome aboard!',
    icon: 'pi pi-flag',
    tone: 'bg-emerald-100 text-emerald-800',
    isActive: false,
  },
  [ECandidateApplicationStatus.REJECTED]: {
    label: 'Not selected',
    description: 'Not this time. Your profile stays ready for other roles.',
    icon: 'pi pi-times-circle',
    tone: 'bg-surface-100 text-content-secondary',
    isActive: false,
  },
  [ECandidateApplicationStatus.WITHDRAWN]: {
    label: 'Withdrawn',
    description: 'You withdrew this application.',
    icon: 'pi pi-undo',
    tone: 'bg-surface-100 text-content-secondary',
    isActive: false,
  },
};

export const CAREER_APPLICATION_FILTER_TABS: ICareerApplicationFilterTab[] = [
  { filter: ECareerApplicationFilter.ACTIVE, label: 'Active' },
  { filter: ECareerApplicationFilter.CLOSED, label: 'Closed' },
  { filter: ECareerApplicationFilter.ALL, label: 'All' },
];

export const CAREER_APPLICATION_MESSAGES = {
  SUCCESS: {
    APPLIED: 'Application sent. You can follow it in My applications.',
    WITHDRAWN: 'Application withdrawn.',
  },
  EMPTY: {
    [ECareerApplicationFilter.ACTIVE]: 'No applications in progress.',
    [ECareerApplicationFilter.CLOSED]: 'No closed applications.',
    [ECareerApplicationFilter.ALL]: 'You have not applied for any job yet.',
  },
  /** HR's note when a rejection was undone. */
  REOPENED: 'Reopened',
  /** On a rejection HR later took back. */
  REVERSED: 'Reversed: HR reopened your application',
} as const;

/** Buttons on an application card. */
export const CAREER_APPLICATION_ACTION_TEXT = {
  VIEW_JOB: 'View job',
  APPLY_AGAIN: 'Apply again',
  WITHDRAW: 'Withdraw',
} as const;
