import {
  EInterviewMode,
  EInterviewRoundType,
} from '../types/candidate-interview.enum';
import { ICareerInterviewModeMeta } from '../types/interview.interface';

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
