import { ECandidateApplicationStatus } from './candidate-application.enum';
import { ECandidateTestStatus } from './candidate-test.enum';
import { EInterviewStatus } from './candidate-interview.enum';
import { EJourneyStepState, ENextStepTone } from './application-journey.enum';
import { EOfferStatus } from './candidate-offer.enum';

/** The latest round that was not cancelled, as the journey needs it. */
export interface IJourneyInterviewFact {
  status: EInterviewStatus;
  roundNumber: number;
  scheduledAt: string;
}

/** What the journey is drawn from; HR and the candidate build it from their own data. */
export interface IJourneyFacts {
  status: ECandidateApplicationStatus;
  /** "10 Dec 2026" */
  appliedOn: string;
  /** The latest test that was not cancelled. */
  testStatus: ECandidateTestStatus | null;
  interview: IJourneyInterviewFact | null;
  /** The newest offer version. */
  offer: IJourneyOfferFact | null;
  /** HR skipped the MCQ test, and no test was sent after it. */
  testSkipped?: boolean;
  /** HR skipped the interviews, and no round was scheduled after it. */
  interviewSkipped?: boolean;
}

export interface IJourneyOfferFact {
  status: EOfferStatus;
  isExpired: boolean;
}

/** What the step a closed application stopped at says, per reader. */
export interface IJourneyClosedText {
  rejected: string;
  withdrawn: string;
}

/** One step: Applied, Review, Shortlisted, MCQ test, Interview, Offer, Hired. */
export interface IJourneyStep {
  label: string;
  /** "Passed", "Round 2 · 12 Dec"; empty for steps not reached. */
  note: string;
  state: EJourneyStepState;
}

/** Classes and icon of a step circle, its label and the line to the next step. */
export interface IJourneyStepStyle {
  /** Empty: the step number shows instead. */
  icon: string;
  circle: string;
  label: string;
  line: string;
}

/** The "what happens now" box. */
export interface INextStep {
  tone: ENextStepTone;
  /** "Your move", "Waiting for the candidate" */
  badge: string;
  title: string;
  message: string;
}

export interface INextStepToneStyle {
  icon: string;
  box: string;
  iconBox: string;
  badge: string;
}
