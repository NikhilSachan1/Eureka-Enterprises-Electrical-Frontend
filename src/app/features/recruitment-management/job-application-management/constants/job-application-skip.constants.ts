import { ICONS } from '@shared/constants';
import { EButtonActionType, EButtonSeverity } from '@shared/types';
import { ECandidateApplicationStatus } from '@features/recruitment-shared/types/candidate-application.enum';
import {
  EApplicationHistoryKind,
  EJobApplicationSkipStage,
} from '../types/job-application.enum';
import {
  EJobApplicationCardNoteTone,
  EJobApplicationStageTone,
} from '@features/recruitment-shared/types/recruitment-card.enum';

/** Interviews can be skipped from these statuses; same as the API. */
export const JOB_APPLICATION_SKIPPABLE_INTERVIEW_STATUSES: ECandidateApplicationStatus[] =
  [
    ECandidateApplicationStatus.SHORTLISTED,
    ECandidateApplicationStatus.INTERVIEW,
  ];

/** The dialog's action type, which sets its colour and icon. */
export const JOB_APPLICATION_SKIP_DIALOG_TYPE = EButtonActionType.CHANGE_STATUS;

/** The skip button on each panel. */
export const JOB_APPLICATION_SKIP_BUTTON: Record<
  EJobApplicationSkipStage,
  { label: string; icon: string; severity: EButtonSeverity }
> = {
  [EJobApplicationSkipStage.TEST]: {
    label: 'Skip MCQ Test',
    icon: ICONS.COMMON.FORWARD,
    severity: EButtonSeverity.WARNING,
  },
  [EJobApplicationSkipStage.INTERVIEW]: {
    label: 'Skip Interviews',
    icon: ICONS.COMMON.FORWARD,
    severity: EButtonSeverity.WARNING,
  },
};

/** The card that stands in for a skipped stage. */
export const JOB_APPLICATION_SKIP_CARD = {
  TITLE: {
    [EJobApplicationSkipStage.TEST]: 'MCQ test skipped',
    [EJobApplicationSkipStage.INTERVIEW]: 'Interviews skipped',
  } as Record<EJobApplicationSkipStage, string>,
  STATUS: 'Skipped',
  /** A test or round was sent after the skip. */
  STATUS_EARLIER: 'Skipped earlier',
  TONE: EJobApplicationStageTone.INFO,
  NOTE_LABEL: 'Reason',
  NOTE_TONE: EJobApplicationCardNoteTone.INFO,
} as const;

export const JOB_APPLICATION_SKIP_MESSAGES = {
  LOADING: {
    [EJobApplicationSkipStage.TEST]: {
      title: 'Skipping the test',
      message: 'Saving the reason…',
    },
    [EJobApplicationSkipStage.INTERVIEW]: {
      title: 'Skipping the interviews',
      message: 'Saving the reason…',
    },
  } as Record<EJobApplicationSkipStage, { title: string; message: string }>,
  HINT: 'Required. It stays in the history with your name. You can still send a test or schedule a round later.',
} as const;

/** History rows for a skipped stage. */
export const JOB_APPLICATION_SKIP_HISTORY_TITLE: Partial<
  Record<EApplicationHistoryKind, string>
> = {
  [EApplicationHistoryKind.TEST_SKIPPED]: 'MCQ test skipped',
  [EApplicationHistoryKind.INTERVIEW_SKIPPED]: 'Interviews skipped',
};
