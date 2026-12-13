import {
  IJobApplicationCardField,
  IJobApplicationCardNote,
  IJobApplicationCardStep,
} from '@features/recruitment-shared/types/recruitment-card.interface';
import { EInterviewStatus } from '@features/recruitment-shared/types/candidate-interview.enum';
import { EButtonSeverity } from '@shared/types';
import { EJobApplicationInterviewAction } from './job-application.enum';
import { EJobApplicationStageTone } from '@features/recruitment-shared/types/recruitment-card.enum';
import { IJobApplicationInterviewDto } from './job-application-interview.dto';

/** A note on a round, with what was done, who did it and when. */
export interface IJobApplicationInterviewNote {
  note: string | null;
  /** "Rescheduled from … to …", "Passed" */
  action: string;
  byName: string | null;
  /** "Mon, 15 Dec 2026, 10:30 am" */
  at: string;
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
  /** When the round was scheduled; places the card among skips. */
  createdAt: string;
  /** The card: when, how, who and the rating. */
  fields: IJobApplicationCardField[];
  /** The card's notes: for the candidate, reschedules, hold, result, cancel, feedback. */
  notes: IJobApplicationCardNote[];
  /** Scheduled, held, result or cancelled: when and by whom. */
  steps: IJobApplicationCardStep[];
  statusTone: EJobApplicationStageTone;
  status: EInterviewStatus;
  /** "Round 2 · HR" */
  title: string;
  statusLabel: string;
  isCancelled: boolean;
  when: string;
  /** Scheduled and still ahead: highlighted. */
  isUpcoming: boolean;
  duration: string;
  modeLabel: string;
  modeIcon: string;
  interviewerName: string;
  location: string | null;
  meetingLink: string | null;
  candidateNote: string | null;
  scheduled: IJobApplicationInterviewNote;
  reschedules: IJobApplicationInterviewNote[];
  cancel: IJobApplicationInterviewNote | null;
  /** Internal. */
  rating: number | null;
  feedback: string | null;
  feedbackBy: IJobApplicationInterviewNote | null;
  completed: IJobApplicationInterviewNote | null;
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
