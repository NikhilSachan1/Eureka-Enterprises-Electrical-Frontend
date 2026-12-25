import {
  IJobApplicationCardField,
  IJobApplicationCardNote,
  IJobApplicationCardStep,
} from '@features/recruitment-shared/types/recruitment-card.interface';
import { ECandidateTestStatus } from '@features/recruitment-shared/types/candidate-test.enum';
import { EButtonActionType, EButtonSeverity } from '@shared/types';
import { EJobApplicationAnswerFilter } from './job-application.enum';
import { EJobApplicationStageTone } from '@features/recruitment-shared/types/recruitment-card.enum';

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
  /** Why the answer is correct; null when the question has none. */
  explanation: string | null;
  /** "Basic" etc.; null on tests sent before levels existed. */
  levelLabel: string | null;
  levelClass: string | null;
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
  /** Places the card among skips. */
  sentAt: string;
  /** The card: score, pass marks, setup and each step. */
  fields: IJobApplicationCardField[];
  notes: IJobApplicationCardNote[];
  /** Sent, started, submitted, decided or cancelled: when and by whom. */
  steps: IJobApplicationCardStep[];
  status: ECandidateTestStatus;
  /** Short, for the card pill: "Passed". */
  statusLabel: string;
  statusTone: EJobApplicationStageTone;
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
  changeToTone: EJobApplicationStageTone | null;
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

/** A button pressed on a test card. */
export interface IJobApplicationTestActionEvent {
  action: IJobApplicationTestAction;
  test: IJobApplicationTestView;
}
