import { ECareerTestReviewFilter } from './candidate-test.enum';
import { IJourneyStep, INextStep } from './application-journey.interface';
import { Signal } from '@angular/core';
import { ECareerApplyStepState } from './candidate-auth.enum';
import {
  ECandidateDocumentField,
  ECandidateDocumentType,
  ECandidateProfileSection,
} from './candidate-profile.enum';
import {
  ICandidateDocumentsFormDto,
  ICandidateProfileDto,
} from './candidate-profile.dto';
import {
  ICandidateApplicationListDto,
  ICandidateApplicationSummaryDto,
} from './candidate-application.dto';
import {
  ECandidateApplicationStatus,
  ECareerApplicationFilter,
} from './candidate-application.enum';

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
  /** The count from the applications summary. */
  summaryKey: keyof ICandidateApplicationSummaryDto;
}

/** How an application status looks to the candidate. */
export interface ICareerApplicationStatusMeta {
  label: string;
  /** What it means for the candidate, in one line. */
  description: string;
  icon: string;
  /** Tailwind classes for the status chip. */
  tone: string;
  /** Still in progress (shown under "Active"). */
  isActive: boolean;
}

/** An application as My applications shows it. */
export interface ICareerApplicationCard {
  id: string;
  status: ECandidateApplicationStatus;
  statusMeta: ICareerApplicationStatusMeta;
  appliedOn: string;
  updatedOn: string;
  canWithdraw: boolean;
  /** Withdrawn, and the job is still open. */
  canApplyAgain: boolean;
  jobId: string;
  jobTitle: string;
  designationLabel: string | null;
  location: string;
  employmentTypeLabel: string;
  initials: string;
  isJobOpen: boolean;
  test: ICareerApplicationTestCard | null;
  /** Interview rounds, newest first. */
  interviews: ICareerInterviewCard[];
  /** Notes left when the application was moved, newest first. */
  actionNotes: ICareerActionNote[];
  journey: IJourneyStep[];
  nextStep: ICareerNextStep;
  /** Interviews, test and HR notes: how many there are to show. */
  updateCount: number;
}

/** A note left with an action, and "Shortlisted by Asha Verma · 10 Dec 2026, 12:30 pm". */
export interface ICareerActionNote {
  note: string;
  byLine: string;
}

/** A tab on My applications. */
export interface ICareerApplicationFilterTab {
  filter: ECareerApplicationFilter;
  label: string;
}

/** The candidate's applications, kept with the candidate they belong to. */
export interface ICareerApplicationState {
  candidateId: string;
  list: ICandidateApplicationListDto;
}

/** One part of the candidate profile. */
export interface ICareerProfileSection {
  section: ECandidateProfileSection;
  title: string;
  description: string;
  icon: string;
  /** Not needed to apply, and not counted in the percent. */
  isOptional?: boolean;
  /** Locked until Education & experience says fresher or experienced. */
  needsCareerAnswer?: boolean;
}

/** A profile part with whether the candidate has filled it in. */
export interface ICareerProfileSectionView extends ICareerProfileSection {
  isDone: boolean;
  /** Can't be opened yet: it depends on an earlier part. */
  isLocked: boolean;
}

/**
 * A section of the documents step. Each cell is one grid column of fields stacked
 * together, e.g. a card's number above its upload.
 */
export interface ICareerDocumentSection {
  title: string;
  description: string;
  icon: string;
  cells: (keyof ICandidateDocumentsFormDto)[][];
}

/** A saved degree or job, as shown in the list on the education step. */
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

/** The loaded profile with the candidate it belongs to. */
export interface ICandidateProfileState {
  candidateId: string;
  profile: ICandidateProfileDto;
}

/** A file in the documents form and the document type it is for. */
export interface ICareerDocumentFile {
  type: ECandidateDocumentType;
  file: File;
}

/** Files per field of the documents form. */
export type ICareerDocumentFiles = Partial<
  Record<ECandidateDocumentField, File[]>
>;

/** The MCQ test strip on an application card. */
export interface ICareerApplicationTestCard {
  id: string;
  label: string;
  description: string;
  icon: string;
  /** Tailwind classes for the strip. */
  tone: string;
  /** Start / Continue; null when there is nothing to do. */
  actionLabel: string | null;
  /** The note left when it was passed, failed or cancelled. */
  actionNote: ICareerActionNote | null;
}

/** How a test status looks to the candidate. */
export interface ICareerTestStatusMeta {
  label: string;
  icon: string;
  tone: string;
  actionLabel: string | null;
}

export interface ICareerTestOptionView {
  index: number;
  letter: string;
  text: string;
}

export interface ICareerTestQuestionView {
  id: string;
  number: number;
  question: string;
  options: ICareerTestOptionView[];
  /** More than one right option: checkboxes and "Select all that apply". */
  isMultiple: boolean;
}

/** An option on the candidate's answer sheet. */
export interface ICareerTestReviewOption {
  letter: string;
  text: string;
  isCorrect: boolean;
  isChosen: boolean;
}

/** A question on the candidate's answer sheet. */
export interface ICareerTestReviewItem {
  id: string;
  number: number;
  question: string;
  options: ICareerTestReviewOption[];
  isCorrect: boolean;
  isSkipped: boolean;
  isMultiple: boolean;
}

/** A tab over the answer sheet, with how many questions it holds. */
export interface ICareerTestReviewTab {
  value: ECareerTestReviewFilter;
  label: string;
  count: number;
}

/** A page that may hold the user back when they try to leave it. */
export interface ICareerLeaveCheck {
  canLeave: () => boolean;
}

/** How an interview status looks to the candidate. */
export interface ICareerInterviewStatusMeta {
  label: string;
  icon: string;
  /** Tailwind classes for the status pill. */
  tone: string;
}

export interface ICareerInterviewModeMeta {
  label: string;
  icon: string;
}

/** One interview round on My applications. */
export interface ICareerInterviewCard {
  id: string;
  /** "Round 1 · Technical interview" */
  title: string;
  statusMeta: ICareerInterviewStatusMeta;
  isCancelled: boolean;
  /** "Mon, 15 Dec 2026, 10:30 am" */
  when: string;
  duration: string;
  modeLabel: string;
  modeIcon: string;
  interviewerName: string;
  location: string | null;
  meetingLink: string | null;
  isPhone: boolean;
  candidateNote: string | null;
  /** The latest reschedule, the cancellation and the result, each with who and when. */
  notes: ICareerActionNote[];
}

/** The "what now" box on an application card, with the one thing to do, if any. */
export interface ICareerNextStep extends INextStep {
  /** Start or continue the test. */
  testAction: { label: string; testId: string } | null;
  /** Open the offer page. */
  offerAction: { label: string; offerId: string } | null;
  /** Video interview link, for the next round. */
  joinUrl: string | null;
  /** "Round 1 · Technical · Video call with Asha Verma" */
  detail: string | null;
  /** HR's latest note, when the application is closed. */
  note: ICareerActionNote | null;
}
