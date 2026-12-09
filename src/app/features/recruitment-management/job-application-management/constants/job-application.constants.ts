import { ECandidateApplicationStatus } from '@features/career-portal/types/candidate-application.enum';
import { ECandidateDocumentType } from '@features/career-portal/types/candidate-profile.enum';
import { ICONS } from '@shared/constants';
import { EButtonActionType, EButtonSeverity } from '@shared/types';
import { IJobApplicationMoveAction } from '../types/job-application.interface';

/** HR's names for each status (the candidate sees friendlier ones). */
export const JOB_APPLICATION_STATUS_LABELS: Record<
  ECandidateApplicationStatus,
  string
> = {
  [ECandidateApplicationStatus.APPLIED]: 'Applied',
  [ECandidateApplicationStatus.IN_REVIEW]: 'In Review',
  [ECandidateApplicationStatus.SHORTLISTED]: 'Shortlisted',
  [ECandidateApplicationStatus.INTERVIEW]: 'Interview',
  [ECandidateApplicationStatus.OFFERED]: 'Offered',
  [ECandidateApplicationStatus.HIRED]: 'Hired',
  [ECandidateApplicationStatus.REJECTED]: 'Rejected',
  [ECandidateApplicationStatus.WITHDRAWN]: 'Withdrawn',
};

/** For the status filter. */
export const JOB_APPLICATION_STATUS_OPTIONS = Object.values(
  ECandidateApplicationStatus
).map(status => ({
  label: JOB_APPLICATION_STATUS_LABELS[status],
  value: status,
}));

/** Same moves as the API allows HR in this phase; interview and offer steps come later. */
export const JOB_APPLICATION_HR_TRANSITIONS: Partial<
  Record<ECandidateApplicationStatus, ECandidateApplicationStatus[]>
> = {
  [ECandidateApplicationStatus.APPLIED]: [
    ECandidateApplicationStatus.IN_REVIEW,
    ECandidateApplicationStatus.SHORTLISTED,
    ECandidateApplicationStatus.REJECTED,
  ],
  [ECandidateApplicationStatus.IN_REVIEW]: [
    ECandidateApplicationStatus.SHORTLISTED,
    ECandidateApplicationStatus.REJECTED,
  ],
  [ECandidateApplicationStatus.SHORTLISTED]: [
    ECandidateApplicationStatus.IN_REVIEW,
    ECandidateApplicationStatus.REJECTED,
  ],
  [ECandidateApplicationStatus.INTERVIEW]: [
    ECandidateApplicationStatus.REJECTED,
  ],
};

/** The buttons, in the order the detail page shows them. */
export const JOB_APPLICATION_MOVE_ACTIONS: IJobApplicationMoveAction[] = [
  {
    status: ECandidateApplicationStatus.IN_REVIEW,
    actionType: EButtonActionType.CHANGE_STATUS,
    label: 'Mark In Review',
    icon: ICONS.COMMON.VIEW,
    severity: EButtonSeverity.SECONDARY,
    needsNote: false,
  },
  {
    status: ECandidateApplicationStatus.SHORTLISTED,
    actionType: EButtonActionType.APPROVE,
    label: 'Shortlist',
    icon: ICONS.ACTIONS.CHECK_CIRCLE,
    severity: EButtonSeverity.SUCCESS,
    needsNote: false,
  },
  {
    status: ECandidateApplicationStatus.REJECTED,
    actionType: EButtonActionType.REJECT,
    label: 'Reject',
    icon: ICONS.ACTIONS.BAN,
    severity: EButtonSeverity.DANGER,
    needsNote: true,
  },
];

export const JOB_APPLICATION_DOCUMENT_LABELS: Record<
  ECandidateDocumentType,
  string
> = {
  [ECandidateDocumentType.PROFILE_PICTURE]: 'Profile photo',
  [ECandidateDocumentType.RESUME]: 'Resume',
  [ECandidateDocumentType.SALARY_SLIP]: 'Salary slip',
  [ECandidateDocumentType.BANK_STATEMENT]: 'Bank statement',
  [ECandidateDocumentType.DEGREE_CERTIFICATE]: 'Degree certificate',
  [ECandidateDocumentType.AADHAR]: 'Aadhaar card',
  [ECandidateDocumentType.PAN]: 'PAN card',
  [ECandidateDocumentType.PASSPORT]: 'Passport',
  [ECandidateDocumentType.DRIVING_LICENSE]: 'Driving licence',
  [ECandidateDocumentType.ESIC]: 'ESIC card',
  [ECandidateDocumentType.UAN]: 'UAN card',
};

export const JOB_APPLICATION_MESSAGES = {
  LOADING: {
    MOVE: (label: string) => ({
      title: label,
      message: 'Updating the application…',
    }),
    FILE: { title: 'Opening file', message: 'Getting a secure link…' },
  },
  ERROR: {
    LOAD: 'Could not load this application.',
    MOVE: 'Could not update the application.',
    FILE: 'Could not open this file.',
  },
  NOTE_HINT: {
    REQUIRED:
      'The candidate does not see this. It stays in the history for HR.',
    OPTIONAL: 'Optional. Only HR sees it, in the history.',
  },
} as const;

/** Same limit as the API. */
export const JOB_APPLICATION_NOTE_MAX_LENGTH = 1000;

/** Route data key for the job filter's options. */
export const JOB_APPLICATION_JOB_OPTIONS_KEY = 'jobOptions';
