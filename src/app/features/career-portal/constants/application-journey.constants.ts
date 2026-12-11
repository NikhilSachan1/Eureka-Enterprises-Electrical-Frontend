import { ECandidateTestStatus } from '../types/candidate-test.enum';
import { EInterviewStatus } from '../types/candidate-interview.enum';
import { EOfferStatus } from '../types/candidate-offer.enum';
import {
  EJourneyStepState,
  ENextStepTone,
} from '../types/application-journey.enum';
import {
  IJourneyStepStyle,
  INextStepToneStyle,
} from '../types/application-journey.interface';

/** Index of each step in JOURNEY_STEP_LABELS. */
export const JOURNEY_STEP_INDEX = {
  APPLIED: 0,
  REVIEW: 1,
  SHORTLIST: 2,
  TEST: 3,
  INTERVIEW: 4,
  OFFER: 5,
  HIRED: 6,
} as const;

export const JOURNEY_STEP_LABELS = [
  'Applied',
  'Review',
  'Shortlisted',
  'MCQ test',
  'Interview',
  'Offer',
  'Hired',
] as const;

export const JOURNEY_TEXT = {
  /** The note on the step the application is on, by step index. */
  NOW: [
    'Waiting for review',
    'Being reviewed',
    'Test or interview next',
    'Not sent yet',
    'Not scheduled yet',
    'Being prepared',
    'Joined',
  ],
  DONE: 'Done',
  OFFER_EXPIRED: 'Expired',
  OFFER: {
    [EOfferStatus.SENT]: 'Waiting for reply',
    [EOfferStatus.COUNTERED]: 'Counter-offer',
    [EOfferStatus.ACCEPTED]: 'Accepted',
    [EOfferStatus.DECLINED]: 'Declined',
    [EOfferStatus.REVISED]: 'Revised',
    [EOfferStatus.WITHDRAWN]: 'Withdrawn',
  } as Record<EOfferStatus, string>,
  SKIPPED: 'Not needed',
  TEST: {
    [ECandidateTestStatus.SENT]: 'Sent, not started',
    [ECandidateTestStatus.IN_PROGRESS]: 'Being taken now',
    [ECandidateTestStatus.SUBMITTED]: 'Submitted, result pending',
    [ECandidateTestStatus.PASSED]: 'Passed',
    [ECandidateTestStatus.FAILED]: 'Failed',
    [ECandidateTestStatus.CANCELLED]: 'Cancelled',
  } as Record<ECandidateTestStatus, string>,
  /** (round number, short date) */
  INTERVIEW: {
    [EInterviewStatus.SCHEDULED]: (round: number, date: string) =>
      `Round ${round} · ${date}`,
    [EInterviewStatus.COMPLETED]: (round: number) =>
      `Round ${round} held, result pending`,
    [EInterviewStatus.ON_HOLD]: (round: number) => `Round ${round} on hold`,
    [EInterviewStatus.PASSED]: (round: number) => `Round ${round} passed`,
    [EInterviewStatus.FAILED]: (round: number) => `Round ${round} failed`,
    [EInterviewStatus.CANCELLED]: (round: number) => `Round ${round} cancelled`,
  } as Record<EInterviewStatus, (round: number, date: string) => string>,
} as const;

export const JOURNEY_STEP_STYLES: Record<EJourneyStepState, IJourneyStepStyle> =
  {
    [EJourneyStepState.DONE]: {
      icon: 'pi pi-check',
      circle: 'border-green-600 bg-green-600 text-white',
      label: 'text-content',
      line: 'bg-green-500',
    },
    [EJourneyStepState.CURRENT]: {
      icon: 'pi pi-circle-fill',
      circle:
        'border-primary-500 bg-primary-50 text-primary-600 ring-4 ring-primary-100',
      label: 'text-primary-700',
      line: 'bg-border',
    },
    [EJourneyStepState.WAITING]: {
      icon: 'pi pi-clock',
      circle:
        'border-amber-500 bg-amber-50 text-amber-600 ring-4 ring-amber-100',
      label: 'text-amber-700',
      line: 'bg-border',
    },
    [EJourneyStepState.FAILED]: {
      icon: 'pi pi-times',
      circle: 'border-red-500 bg-red-500 text-white',
      label: 'text-red-700',
      line: 'bg-border',
    },
    [EJourneyStepState.STOPPED]: {
      icon: 'pi pi-minus',
      circle: 'border-surface-300 bg-surface-200 text-content-secondary',
      label: 'text-content-secondary',
      line: 'bg-border',
    },
    [EJourneyStepState.SKIPPED]: {
      icon: 'pi pi-minus',
      circle:
        'border-dashed border-surface-300 bg-bg-paper text-content-secondary',
      label: 'text-content-secondary',
      line: 'bg-green-500',
    },
    [EJourneyStepState.UPCOMING]: {
      icon: '',
      circle: 'border-surface-300 bg-bg-paper text-content-secondary',
      label: 'text-content-secondary',
      line: 'bg-border',
    },
  };

export const NEXT_STEP_TONE_STYLES: Record<ENextStepTone, INextStepToneStyle> =
  {
    [ENextStepTone.ACTION]: {
      icon: 'pi pi-bolt',
      box: 'border-amber-200 bg-amber-50/70',
      iconBox: 'bg-amber-100 text-amber-700',
      badge: 'bg-amber-100 text-amber-800',
    },
    [ENextStepTone.WAITING]: {
      icon: 'pi pi-hourglass',
      box: 'border-sky-200 bg-sky-50/70',
      iconBox: 'bg-sky-100 text-sky-700',
      badge: 'bg-sky-100 text-sky-800',
    },
    [ENextStepTone.GOOD]: {
      icon: 'pi pi-check-circle',
      box: 'border-green-200 bg-green-50/70',
      iconBox: 'bg-green-100 text-green-700',
      badge: 'bg-green-100 text-green-800',
    },
    [ENextStepTone.CLOSED]: {
      icon: 'pi pi-lock',
      box: 'border-border bg-surface-50',
      iconBox: 'bg-surface-100 text-content-secondary',
      badge: 'bg-surface-100 text-content-secondary',
    },
  };
