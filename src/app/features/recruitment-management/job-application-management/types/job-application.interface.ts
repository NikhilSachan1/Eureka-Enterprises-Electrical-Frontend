import { ECandidateApplicationStatus } from '@features/career-portal/types/candidate-application.enum';
import {
  EButtonActionType,
  EButtonSeverity,
  IOptionDropdown,
} from '@shared/types';
import {
  IJobApplicationGetBaseResponseDto,
  IJobApplicationSkipDto,
} from './job-application.dto';
import {
  EJobApplicationCardNoteTone,
  EJobApplicationDetailTab,
  EJobApplicationStageTone,
} from './job-application.enum';
import { IJobApplicationTestDto } from './job-application-test.dto';
import { IJobApplicationTestView } from './job-application-test.interface';
import { IJobApplicationInterviewDto } from './job-application-interview.dto';
import { IJobApplicationOfferDto } from './job-application-offer.dto';
import { IJobApplicationJoiningPanelDto } from './job-application-joining.dto';
import { INextStep } from '@features/career-portal/types/application-journey.interface';

/** A row in HR's applications table. */
export interface IJobApplication {
  id: string;
  candidateName: string;
  contact: string;
  jobTitle: string;
  experience: string;
  expectedCtc: string;
  noticePeriod: string;
  location: string;
  statusValue: ECandidateApplicationStatus;
  status: string;
  progress: IJobApplicationProgress;
  appliedAt: string;
  originalRawData: IJobApplicationGetBaseResponseDto;
}

/** One step of the pipeline column. */
export interface IJobApplicationProgressStep {
  label: string;
  /** What the step means for this application: a date, "HR is reviewing", "Passed", … */
  note: string;
  stateClass: string;
}

/** The vertical pipeline shown in the applications list. */
export interface IJobApplicationProgress {
  steps: IJobApplicationProgressStep[];
}

/** A button with its dialog type. */
export interface IJobApplicationButtonAction {
  actionType: EButtonActionType;
  label: string;
  icon: string;
  severity: EButtonSeverity;
}

/** A button that moves an application to another status. */
export interface IJobApplicationMoveAction {
  status: ECandidateApplicationStatus;
  actionType: EButtonActionType;
  label: string;
  icon: string;
  severity: EButtonSeverity;
  /** HR must say why. */
  needsNote: boolean;
}

/** What the change-status dialog needs to know about the application. */
export interface IJobApplicationMoveTarget {
  id: string;
  candidateName: string;
  jobTitle: string;
  status: ECandidateApplicationStatus;
  /** Reopen only: where the application goes back to. */
  reopenTo?: ECandidateApplicationStatus | null;
}

export interface IJobApplicationInfoItem {
  label: string;
  value: string;
  /** Spans the whole row. */
  isWide?: boolean;
}

export interface IJobApplicationInfoSection {
  title: string;
  icon: string;
  items: IJobApplicationInfoItem[];
}

export interface IJobApplicationDocumentItem {
  id: string;
  typeLabel: string;
  fileName: string;
  sizeLabel: string;
  icon: string;
}

export interface IJobApplicationHistoryItem {
  id: string;
  title: string;
  /** Test steps: "10 questions · 15 min · pass 4 / 10", "Score 7 / 10", … */
  detail: string | null;
  note: string | null;
  byLine: string;
  at: string;
  /** Classes for the timeline dot. */
  dotClass: string;
}

/** The detail page, shaped for the template. */
export interface IJobApplicationDetailView {
  id: string;
  status: ECandidateApplicationStatus;
  statusLabel: string;
  candidateName: string;
  initials: string;
  email: string;
  phone: string;
  jobTitle: string;
  jobMeta: string;
  isJobOpen: boolean;
  appliedAt: string;
  headline: IJobApplicationInfoItem[];
  sections: IJobApplicationInfoSection[];
  skills: string[];
  documents: IJobApplicationDocumentItem[];
  photoDocumentId: string | null;
  /** With its extension, so the gallery can tell the file type. */
  photoFileName: string | null;
  history: IJobApplicationHistoryItem[];
  moves: IJobApplicationMoveAction[];
  /** Why it was rejected or withdrawn, and who did it; null while it is still moving. */
  closure: IJobApplicationClosure | null;
  /** Rejected: the status a reopen moves it back to. */
  reopenTo: ECandidateApplicationStatus | null;
  /** Stages HR skipped, newest first. */
  skips: IJobApplicationSkipDto[];
}

/** The banner on a rejected or withdrawn application. */
export interface IJobApplicationClosure {
  title: string;
  reason: string;
  byLine: string;
  at: string;
  isRejected: boolean;
}

/** Config lists used to show labels instead of stored codes. */
export interface IJobApplicationLookups {
  degrees: IOptionDropdown[];
  branches: IOptionDropdown[];
  genders: IOptionDropdown[];
  bloodGroups: IOptionDropdown[];
  bankNames: IOptionDropdown[];
}

/** A tab on HR's application page. */
export interface IJobApplicationDetailTab {
  id: EJobApplicationDetailTab;
  label: string;
  icon: string;
}

/** One labelled value on a test, interview or offer card. */
export interface IJobApplicationCardField {
  icon: string;
  label: string;
  value: string;
  /** Opens in a new tab (meeting link). */
  href?: string | null;
  /** Colour of the value, e.g. a passing score. */
  valueClass?: string;
}

/** A note under a card's fields: what was said, and by whom. */
export interface IJobApplicationCardNote {
  /** The chip: "Feedback", "Rescheduled". */
  label: string;
  /** A line under the name, e.g. "From 12 Dec, 11:00 am to 15 Dec, 3:00 pm". */
  detail?: string | null;
  text: string;
  /** Who said it; with no name the tone icon shows instead of initials. */
  byName?: string | null;
  byInitials?: string | null;
  /** "10 Dec 2026, 4:15 pm" */
  at?: string | null;
  tone: EJobApplicationCardNoteTone;
}

/** One step on a card's timeline: what happened, when, and who did it. */
export interface IJobApplicationCardStep {
  label: string;
  icon: string;
  at: string;
  byName: string | null;
  byInitials: string | null;
  tone: EJobApplicationCardNoteTone;
}

/** Colours of a note or a timeline step by its tone. */
export interface IJobApplicationCardNoteToneStyle {
  /** The text bubble. */
  box: string;
  /** The chip with the label. */
  chip: string;
  icon: string;
  /** The round icon when no person said it, and the timeline dot. */
  iconBox: string;
}

/** A stage card on HR's application page: where that stage stands, at a glance. */
export interface IJobApplicationStageTile {
  id: EJobApplicationDetailTab;
  label: string;
  icon: string;
  /** The big figure: "85%", "2 of 3 passed", "₹48,000 / month"; a dash before anything happened. */
  value: string;
  /** "34 / 40 · decided by Priya Sharma" */
  caption: string;
  /** The pill: "Passed", "Awaiting reply". */
  status: string;
  tone: EJobApplicationStageTone;
  /** Not reached yet: shown faded and cannot be opened. */
  isReached: boolean;
}

/** Classes of a stage card by its tone. */
export interface IJobApplicationStageToneStyle {
  pill: string;
  icon: string;
  dot: string;
}

/** One figure on the "right now" card. */
export interface IJobApplicationNowFact {
  label: string;
  value: string;
}

/** The "right now" card: what is happening, the figures behind it, and the stage to act in. */
export interface IJobApplicationNowView {
  step: INextStep;
  facts: IJobApplicationNowFact[];
  stage: EJobApplicationDetailTab;
}

/** The dot and the small heading of the "right now" card, by who has to act. */
export interface IJobApplicationNowToneStyle {
  dot: string;
  eyebrow: string;
}

/** What a stage, its tests, rounds and offers are read from. */
export interface IJobApplicationStageSource {
  detail: IJobApplicationDetailView;
  /** Newest first, with their views in the same order. */
  tests: IJobApplicationTestDto[];
  testViews: IJobApplicationTestView[];
  /** Oldest first. */
  interviews: IJobApplicationInterviewDto[];
  /** Newest first. */
  offers: IJobApplicationOfferDto[];
  /** Null until the joining panel loads. */
  joining: IJobApplicationJoiningPanelDto | null;
}

/** The reason field of the skip dialog. */
export interface IJobApplicationSkipForm {
  reason: string | null;
  [key: string]: unknown;
}

/** The application a skip dialog is for. */
export interface IJobApplicationSkipTarget {
  applicationId: string;
  candidateName: string;
  jobTitle: string;
}

/** The card shown in place of a skipped MCQ test or interviews. */
export interface IJobApplicationSkipCard {
  id: string;
  title: string;
  statusLabel: string;
  statusTone: EJobApplicationStageTone;
  notes: IJobApplicationCardNote[];
  /** When HR skipped; places the card among the tests or rounds. */
  at: string;
  /** False once a test or round was sent after it: the card is greyed out. */
  isActive: boolean;
}

/** One card in the Tests or Interviews tab: a test or round, or a skip, newest first. */
export interface IJobApplicationStageEntry<T> {
  key: string;
  item: T | null;
  skip: IJobApplicationSkipCard | null;
}
