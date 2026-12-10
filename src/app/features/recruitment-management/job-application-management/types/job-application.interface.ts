import { ECandidateApplicationStatus } from '@features/career-portal/types/candidate-application.enum';
import {
  EButtonActionType,
  EButtonSeverity,
  IOptionDropdown,
} from '@shared/types';
import { IJobApplicationGetBaseResponseDto } from './job-application.dto';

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
  testStatus: string;
  appliedAt: string;
  originalRawData: IJobApplicationGetBaseResponseDto;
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
  history: IJobApplicationHistoryItem[];
  moves: IJobApplicationMoveAction[];
}

/** Config lists used to show labels instead of stored codes. */
export interface IJobApplicationLookups {
  degrees: IOptionDropdown[];
  branches: IOptionDropdown[];
  genders: IOptionDropdown[];
  bloodGroups: IOptionDropdown[];
  bankNames: IOptionDropdown[];
}
