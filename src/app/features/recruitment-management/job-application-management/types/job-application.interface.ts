import { ECandidateApplicationStatus } from '@features/career-portal/types/candidate-application.enum';
import {
  EButtonActionType,
  EButtonSeverity,
  IOptionDropdown,
} from '@shared/types';
import { IJobApplicationGetBaseResponseDto } from './job-application.dto';
import { EJobApplicationDetailTab } from './job-application.enum';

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
