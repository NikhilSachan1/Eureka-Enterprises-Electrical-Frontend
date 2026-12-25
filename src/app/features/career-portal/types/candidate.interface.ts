import { EJobApplicationStageTone } from '@features/recruitment-shared/types/recruitment-card.enum';
import {
  IJobApplicationCardField,
  IJobApplicationCardNote,
  IJobApplicationCardStep,
} from '@features/recruitment-shared/types/recruitment-card.interface';
import { ECareerTestReviewFilter } from '@features/recruitment-shared/types/candidate-test.enum';
import { INextStep } from '@features/recruitment-shared/types/application-journey.interface';
import { EJourneyStepState } from '@features/recruitment-shared/types/application-journey.enum';
import { Signal } from '@angular/core';
import { ECareerApplyStepState } from './candidate-auth.enum';
import { ECareerOfferResponse } from '@features/recruitment-shared/types/candidate-offer.enum';
import {
  ECandidateDocumentField,
  ECandidateDocumentType,
  ECandidateProfileSection,
} from '@features/recruitment-shared/types/candidate-profile.enum';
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
  ECareerFeedActionKind,
  ECareerStage,
} from '@features/recruitment-shared/types/candidate-application.enum';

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
  /** Notes left when the application was moved, newest first. */
  actionNotes: ICareerActionNote[];
  nextStep: ICareerNextStep;
  /** Application, MCQ test, Interview, Offer, Joining: each with where it stands. */
  stages: ICareerStage[];
  /** The stage the application is on: it opens first and holds the "what now" box. */
  currentStage: ECareerStage;
}

/** A stage as defined once: its journey steps (indexes in JOURNEY_STEP_LABELS). */
export interface ICareerStageDef {
  key: ECareerStage;
  title: string;
  icon: string;
  steps: readonly number[];
}

/** One stage on an application card. */
export interface ICareerStage {
  key: ECareerStage;
  title: string;
  /** "Shortlisted · Test or interview next", "Passed", "Round 2 · 12 Dec" */
  note: string;
  state: EJourneyStepState;
  /** Icon inside the stage's circle: a tick or cross once decided, else the stage icon. */
  icon: string;
  /** One card per thing at this stage (the application, each test, round, skip, offer, letter), newest first; the same card HR sees. */
  cards: ICareerStageCardView[];
  /** How many cards. */
  count: number;
}

/** Words, icon and dot colour of a status change. */
export interface ICareerProgressStyle {
  label: string;
  icon: string;
  dot: string;
}

/** A card at one stage, in HR's card shape: header, fields, timeline in a row, notes as a discussion. */
export interface ICareerStageCardView {
  key: string;
  /** For ordering, newest first. */
  at: number;
  icon: string;
  title: string;
  subtitle: string | null;
  statusLabel: string | null;
  statusTone: EJobApplicationStageTone;
  /** "Latest", "Upcoming" */
  flag: string | null;
  fields: IJobApplicationCardField[];
  steps: IJobApplicationCardStep[];
  notes: IJobApplicationCardNote[];
  isMuted: boolean;
  actions: ICareerFeedAction[];
}

/** A button on a card: start a test, open a letter or the salary breakup, join a call. */
export interface ICareerFeedAction {
  kind: ECareerFeedActionKind;
  /** The test or offer id, or the meeting URL. */
  target: string;
  label: string;
  icon: string;
}

/** How a stage state looks: its words, the badge and the progress segment. */
export interface ICareerStageStateStyle {
  label: string;
  badge: string;
  bar: string;
}

/** A note left with an action, and "Shortlisted by Asha Verma · 10 Dec 2026, 12:30 pm". */
export interface ICareerActionNote {
  note: string;
  byLine: string;
  /** What the note was written with: "Shortlisted", "Reopened". */
  label?: string;
  /** "Reversed: HR reopened your application" on a rejection that was taken back. */
  tag?: string | null;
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

/** Why the test was submitted for the candidate. */
export interface ICareerAutoSubmitNotice {
  title: string;
  reason: string;
  /** "Submitted on 11 Dec 2026, 6:41 pm"; empty when the time is not known. */
  at: string;
  note: string;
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
  /** Why the answer is correct; null when HR did not add one. */
  explanation: string | null;
}

/** A tab over the answer sheet, with how many questions it holds. */
export interface ICareerTestReviewTab {
  value: ECareerTestReviewFilter;
  label: string;
  count: number;
}

/** A page that may hold the user back when they try to leave it. */
export interface ICareerLeaveCheck {
  canLeave: () => boolean | Promise<boolean>;
}

/** How an interview status looks to the candidate. */
export interface ICareerInterviewStatusMeta {
  label: string;
  icon: string;
  /** Tailwind classes for the status pill. */
  tone: string;
}

/** The "what now" box on an application card, with the one thing to do, if any. */
export interface ICareerNextStep extends INextStep {
  /** Start or continue the test. */
  testAction: { label: string; testId: string } | null;
  /** Answer the offer or the appointment letter, right in the box. */
  offerResponse: ICareerOfferResponseAction | null;
  /** Video interview link, for the next round. */
  joinUrl: string | null;
  /** "Round 1 · Technical · Video call with Asha Verma" */
  detail: string | null;
  /** HR's latest note, when the application is closed. */
  note: ICareerActionNote | null;
}

/** The answer buttons in the "what now" box: accept, ask for changes, decline, or accept the appointment letter. */
export interface ICareerOfferResponseAction {
  offerId: string;
  /** "15 Jan 2027", shown in the accept popup. */
  joiningOn: string;
  responses: ECareerOfferResponse[];
}

/** One answer button's look. */
export interface ICareerOfferResponseButton {
  label: string;
  icon: string;
  /** Tailwind classes. */
  className: string;
}
