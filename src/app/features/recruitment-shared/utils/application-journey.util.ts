import {
  JOURNEY_STEP_INDEX,
  JOURNEY_STEP_LABELS,
  JOURNEY_TEXT,
} from '../constants/application-journey.constants';
import { ECandidateApplicationStatus } from '../types/candidate-application.enum';
import { ECandidateTestStatus } from '../types/candidate-test.enum';
import { EInterviewStatus } from '../types/candidate-interview.enum';
import { EOfferStatus } from '../types/candidate-offer.enum';
import { EJourneyStepState } from '../types/application-journey.enum';
import {
  IJourneyClosedText,
  IJourneyFacts,
  IJourneyStep,
} from '../types/application-journey.interface';

const IDX = JOURNEY_STEP_INDEX;

const shortDate = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
});

const isClosed = (status: ECandidateApplicationStatus): boolean =>
  status === ECandidateApplicationStatus.REJECTED ||
  status === ECandidateApplicationStatus.WITHDRAWN;

/** The step the application is on, or the one it stopped at. */
const reachedIndex = (facts: IJourneyFacts): number => {
  switch (facts.status) {
    case ECandidateApplicationStatus.IN_REVIEW:
      return IDX.REVIEW;
    case ECandidateApplicationStatus.SHORTLISTED:
      if (
        facts.testStatus === ECandidateTestStatus.PASSED ||
        facts.testSkipped
      ) {
        return IDX.INTERVIEW;
      }
      return facts.testStatus ? IDX.TEST : IDX.SHORTLIST;
    case ECandidateApplicationStatus.INTERVIEW:
      // Interviews skipped: the offer is next.
      return facts.interviewSkipped ? IDX.OFFER : IDX.INTERVIEW;
    case ECandidateApplicationStatus.OFFERED:
      return IDX.OFFER;
    case ECandidateApplicationStatus.HIRED:
      return IDX.HIRED;
    case ECandidateApplicationStatus.REJECTED:
    case ECandidateApplicationStatus.WITHDRAWN:
      if (facts.offer) {
        return IDX.OFFER;
      }
      if (facts.interviewSkipped) {
        return IDX.OFFER;
      }
      if (facts.interview || facts.testSkipped) {
        return IDX.INTERVIEW;
      }
      return facts.testStatus ? IDX.TEST : IDX.REVIEW;
    default:
      return IDX.APPLIED;
  }
};

/** The state of the step the application is on. */
const reachedState = (
  facts: IJourneyFacts,
  index: number
): EJourneyStepState => {
  switch (facts.status) {
    case ECandidateApplicationStatus.REJECTED:
      return EJourneyStepState.FAILED;
    case ECandidateApplicationStatus.WITHDRAWN:
      return EJourneyStepState.STOPPED;
    case ECandidateApplicationStatus.HIRED:
      return EJourneyStepState.DONE;
    default:
      break;
  }
  if (index === IDX.TEST) {
    if (facts.testStatus === ECandidateTestStatus.SUBMITTED) {
      return EJourneyStepState.WAITING;
    }
    if (facts.testStatus === ECandidateTestStatus.FAILED) {
      return EJourneyStepState.FAILED;
    }
  }
  if (index === IDX.OFFER && facts.offer) {
    if (facts.offer.isExpired) {
      return EJourneyStepState.WAITING;
    }
    switch (facts.offer.status) {
      case EOfferStatus.COUNTERED:
        return EJourneyStepState.WAITING;
      case EOfferStatus.ACCEPTED:
        return EJourneyStepState.DONE;
      default:
        break;
    }
  }
  if (index === IDX.INTERVIEW && facts.interview) {
    switch (facts.interview.status) {
      case EInterviewStatus.COMPLETED:
      case EInterviewStatus.ON_HOLD:
        return EJourneyStepState.WAITING;
      case EInterviewStatus.FAILED:
        return EJourneyStepState.FAILED;
      default:
        break;
    }
  }
  return EJourneyStepState.CURRENT;
};

/** A step the application went past: the test or the interviews may have been skipped, or the test failed. */
const pastState = (facts: IJourneyFacts, i: number): EJourneyStepState => {
  if (i === IDX.INTERVIEW && facts.interviewSkipped) {
    return EJourneyStepState.SKIPPED;
  }
  if (i !== IDX.TEST) {
    return EJourneyStepState.DONE;
  }
  if (facts.testSkipped) {
    return EJourneyStepState.SKIPPED;
  }
  switch (facts.testStatus) {
    case null:
    case ECandidateTestStatus.CANCELLED:
      return EJourneyStepState.SKIPPED;
    case ECandidateTestStatus.FAILED:
      return EJourneyStepState.FAILED;
    default:
      return EJourneyStepState.DONE;
  }
};

const stepNote = (
  facts: IJourneyFacts,
  i: number,
  state: EJourneyStepState,
  isStopStep: boolean,
  closedText: IJourneyClosedText
): string => {
  if (state === EJourneyStepState.UPCOMING) {
    return '';
  }
  if (isStopStep && isClosed(facts.status)) {
    return facts.status === ECandidateApplicationStatus.REJECTED
      ? closedText.rejected
      : closedText.withdrawn;
  }
  if (state === EJourneyStepState.SKIPPED) {
    return JOURNEY_TEXT.SKIPPED;
  }
  if (i === IDX.APPLIED) {
    return facts.appliedOn;
  }
  if (i === IDX.TEST && facts.testStatus) {
    return JOURNEY_TEXT.TEST[facts.testStatus];
  }
  if (i === IDX.OFFER && facts.offer) {
    return facts.offer.isExpired
      ? JOURNEY_TEXT.OFFER_EXPIRED
      : JOURNEY_TEXT.OFFER[facts.offer.status];
  }
  if (i === IDX.INTERVIEW && facts.interview) {
    const { status, roundNumber, scheduledAt } = facts.interview;
    return JOURNEY_TEXT.INTERVIEW[status](
      roundNumber,
      shortDate.format(new Date(scheduledAt))
    );
  }
  return state === EJourneyStepState.DONE
    ? JOURNEY_TEXT.DONE
    : JOURNEY_TEXT.NOW[i];
};

/** Applied → Review → Shortlisted → MCQ test → Interview → Offer → Hired, each with a short note. */
export const toApplicationJourney = (
  facts: IJourneyFacts,
  closedText: IJourneyClosedText
): IJourneyStep[] => {
  const index = reachedIndex(facts);
  const atIndex = reachedState(facts, index);
  return JOURNEY_STEP_LABELS.map((label, i) => {
    const state =
      i < index
        ? pastState(facts, i)
        : i === index
          ? atIndex
          : EJourneyStepState.UPCOMING;
    return {
      label,
      state,
      note: stepNote(facts, i, state, i === index, closedText),
    };
  });
};

/** The step the application is on, or the one it stopped at (index in JOURNEY_STEP_LABELS). */
export const journeyCurrentIndex = (facts: IJourneyFacts): number =>
  reachedIndex(facts);
