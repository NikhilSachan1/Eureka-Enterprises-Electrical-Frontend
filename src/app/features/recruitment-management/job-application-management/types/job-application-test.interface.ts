import { ECandidateTestStatus } from '@features/career-portal/types/candidate-test.enum';
import { EButtonActionType, EButtonSeverity } from '@shared/types';
import { EJobApplicationAnswerFilter } from './job-application.enum';

export interface IJobApplicationTestReviewOption {
  letter: string;
  text: string;
  isCorrect: boolean;
  isChosen: boolean;
}

export interface IJobApplicationTestReviewItem {
  id: string;
  number: number;
  question: string;
  options: IJobApplicationTestReviewOption[];
  isCorrect: boolean;
  isSkipped: boolean;
  /** More than one correct option; scored only when all of them were chosen. */
  isMultiple: boolean;
  /** "B. Ampere" or "A. Copper, C. Aluminium"; null when not answered. */
  chosenLabel: string | null;
  correctLabel: string;
}

/** A tab in the answers drawer. */
export interface IJobApplicationAnswerFilterTab {
  value: EJobApplicationAnswerFilter;
  label: string;
  count: number;
}

/** What the answers drawer is opened with. */
export interface IJobApplicationTestAnswersDrawerData {
  test: IJobApplicationTestView;
  candidateName: string;
}

export interface IJobApplicationTestTimelineItem {
  label: string;
  value: string;
}

/** One test on the detail page, shaped for the template. */
export interface IJobApplicationTestView {
  id: string;
  status: ECandidateTestStatus;
  statusLabel: string;
  setupLabel: string;
  /** "14 / 20", once scored. */
  scoreLabel: string | null;
  /** 0–100, once scored. */
  scorePercent: number | null;
  passMarksLabel: string;
  isAbovePassMarks: boolean | null;
  correctLabel: string | null;
  timeline: IJobApplicationTestTimelineItem[];
  note: string | null;
  /** "Left the test tab 3 times", or null when they stayed. */
  tabSwitchLabel: string | null;
  canDecide: boolean;
  canCancel: boolean;
  /** The latest test, passed or failed, on an open application. */
  canChangeResult: boolean;
  /** Passed or failed: what a change moves it to. */
  changeTo: ECandidateTestStatus | null;
  changeToLabel: string | null;
  /** HR's corrections, oldest first: reason and "Changed from … by … · when". */
  resultChanges: { note: string; byLine: string }[];
  review: IJobApplicationTestReviewItem[];
}

/** A button on a test card. */
export interface IJobApplicationTestAction {
  actionType: EButtonActionType;
  label: string;
  icon: string;
  severity: EButtonSeverity;
}

/** What the test dialogs need. */
export interface IJobApplicationTestTarget {
  applicationId: string;
  candidateName: string;
  jobTitle: string;
  test: IJobApplicationTestView | null;
}

/** The live summary under the send-test form. */
export interface IJobApplicationSendTestSummary {
  totalMarks: number;
  passPercent: number;
  durationMinutes: number;
  single: number;
  multiple: number;
}
