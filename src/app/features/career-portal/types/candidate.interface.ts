import { Signal } from '@angular/core';
import { ECareerApplyStepState } from './candidate-auth.enum';

export interface ICareerApplyStep {
  title: string;
  description: string;
  state: ECareerApplyStepState;
}

/** The job card on the apply page. */
export interface ICareerJobSummary {
  id: string;
  title: string;
  designationLabel: string | null;
  location: string;
  employmentTypeLabel: string;
  experience: string;
  applicationDeadline: string | null;
}

export interface IResendCountdown {
  /** Seconds until "Resend code" is allowed; 0 means now. */
  secondsLeft: Signal<number>;
  start(seconds: number): void;
}

/** A count tile on the careers home page. */
export interface ICareerStatTile {
  label: string;
  icon: string;
  tone: string;
}

/** One part of the candidate profile and whether it is filled in. */
export interface ICareerProfileSection {
  title: string;
  description: string;
  icon: string;
  isDone: boolean;
}

export interface ICareerHiringStep {
  title: string;
  description: string;
  icon: string;
}

/** A job card in "Open roles" on the home page. */
export interface ICareerJobCard extends ICareerJobSummary {
  initials: string;
  isClosingSoon: boolean;
}

/** Everything the apply page shows about a job. */
export interface ICareerJobDetail extends ICareerJobCard {
  salary: string | null;
  openings: number;
  postedAgo: string | null;
  deadlineLabel: string | null;
  daysLeft: number | null;
  aboutParagraphs: string[];
  responsibilities: string[];
  requirements: string[];
  skills: string[];
  qualifications: string[];
}
