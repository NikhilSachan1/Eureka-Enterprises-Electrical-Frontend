import { EInterviewStatus } from '@features/career-portal/types/candidate-interview.enum';
import { EButtonSeverity } from '@shared/types';
import { EJobApplicationInterviewAction } from './job-application.enum';
import { IJobApplicationInterviewDto } from './job-application-interview.dto';

/** A note with "by Asha Verma · 10 Dec 2026, 12:30 pm". */
export interface IJobApplicationInterviewNote {
  note: string | null;
  byLine: string;
}

/** A button on an interview card. */
export interface IJobApplicationInterviewActionButton {
  action: EJobApplicationInterviewAction;
  label: string;
  icon: string;
  severity: EButtonSeverity;
}

/** One round on the detail page, shaped for the template. */
export interface IJobApplicationInterviewView {
  id: string;
  status: EInterviewStatus;
  /** "Round 2 · HR" */
  title: string;
  statusLabel: string;
  isCancelled: boolean;
  when: string;
  duration: string;
  modeLabel: string;
  modeIcon: string;
  interviewerName: string;
  location: string | null;
  meetingLink: string | null;
  candidateNote: string | null;
  /** "Scheduled by Asha Verma · 10 Dec 2026, 12:30 pm" */
  scheduledByLine: string;
  reschedules: IJobApplicationInterviewNote[];
  cancel: IJobApplicationInterviewNote | null;
  /** Internal. */
  rating: number | null;
  feedback: string | null;
  feedbackByLine: string | null;
  hold: IJobApplicationInterviewNote | null;
  result:
    | (IJobApplicationInterviewNote & { label: string; isPassed: boolean })
    | null;
  actions: IJobApplicationInterviewActionButton[];
  /** HR's corrections, oldest first. */
  resultChanges: IJobApplicationInterviewNote[];
}

/** What the interview dialogs need. */
export interface IJobApplicationInterviewTarget {
  applicationId: string;
  candidateName: string;
  jobTitle: string;
  /** Null when scheduling a new round. */
  interview: IJobApplicationInterviewDto | null;
  view: IJobApplicationInterviewView | null;
}
