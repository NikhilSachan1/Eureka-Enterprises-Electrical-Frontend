import {
  EInterviewMode,
  EInterviewRoundType,
  EInterviewStatus,
} from '../types/candidate-interview.enum';
import {
  ICareerInterviewModeMeta,
  ICareerInterviewStatusMeta,
} from '../types/candidate.interface';

/** Round names; HR's screens use them too. */
export const INTERVIEW_ROUND_LABELS: Record<EInterviewRoundType, string> = {
  [EInterviewRoundType.TECHNICAL]: 'Technical',
  [EInterviewRoundType.HR]: 'HR',
  [EInterviewRoundType.FINAL]: 'Final',
};

/** How the interview happens; HR's screens use them too. */
export const INTERVIEW_MODE_META: Record<
  EInterviewMode,
  ICareerInterviewModeMeta
> = {
  [EInterviewMode.IN_PERSON]: {
    label: 'In person',
    icon: 'pi pi-building',
  },
  [EInterviewMode.VIDEO]: { label: 'Video call', icon: 'pi pi-video' },
  [EInterviewMode.PHONE]: { label: 'Phone call', icon: 'pi pi-phone' },
};

/** How a round looks to the candidate. */
export const CAREER_INTERVIEW_STATUS_META: Record<
  EInterviewStatus,
  ICareerInterviewStatusMeta
> = {
  [EInterviewStatus.SCHEDULED]: {
    label: 'Scheduled',
    icon: 'pi pi-calendar',
    tone: 'border-sky-200 bg-sky-50 text-sky-800',
  },
  // Feedback is internal: to the candidate a held round is simply waiting for a result.
  [EInterviewStatus.COMPLETED]: {
    label: 'Result awaited',
    icon: 'pi pi-hourglass',
    tone: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  },
  [EInterviewStatus.ON_HOLD]: {
    label: 'On hold',
    icon: 'pi pi-pause-circle',
    tone: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  [EInterviewStatus.PASSED]: {
    label: 'Cleared',
    icon: 'pi pi-check-circle',
    tone: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  },
  [EInterviewStatus.FAILED]: {
    label: 'Not cleared',
    icon: 'pi pi-times-circle',
    tone: 'border-border bg-surface-50 text-content-secondary',
  },
  [EInterviewStatus.CANCELLED]: {
    label: 'Cancelled',
    icon: 'pi pi-ban',
    tone: 'border-border bg-surface-50 text-content-secondary',
  },
};

export const CAREER_INTERVIEW_TEXT = {
  TITLE: (round: number, type: string) => `Round ${round} · ${type} interview`,
  DURATION: (minutes: number) => `${minutes} min`,
  WITH: 'Interviewer',
  ADDRESS: 'Address',
  LINK: 'Meeting link',
  JOIN: 'Join meeting',
  PHONE_NOTE: 'The interviewer will call you on your registered mobile number.',
  NOTE_FROM_HR: 'Note from HR',
  ACTION: {
    RESCHEDULED: 'Rescheduled',
    CANCELLED: 'Cancelled',
    RESULT: 'Result',
  },
  CANCELLED_AUTOMATICALLY: 'Cancelled when the application closed',
} as const;
