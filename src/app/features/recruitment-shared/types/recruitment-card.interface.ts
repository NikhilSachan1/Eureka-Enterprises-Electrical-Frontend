import {
  EJobApplicationCardNoteTone,
  ERecruitmentViewer,
} from './recruitment-card.enum';
import {
  ECandidateAutoSubmitReason,
  ECandidateTestStatus,
} from '@features/recruitment-shared/types/candidate-test.enum';
import {
  EInterviewMode,
  EInterviewRoundType,
  EInterviewStatus,
} from '@features/recruitment-shared/types/candidate-interview.enum';
import { EOfferActorType } from '@features/recruitment-shared/types/candidate-offer.enum';
import { EJoiningEventKind } from '@features/recruitment-shared/types/candidate-joining.enum';

/** Who reads the card, and how to name the candidate to them. */
export interface IRecruitmentCardContext {
  viewer: ERecruitmentViewer;
  /** The candidate's name, for HR; the candidate reads "You". */
  candidateName: string;
}

/** The body of a card both sides see: labelled values, the timeline and the notes. */
export interface IRecruitmentCardBody {
  fields: IJobApplicationCardField[];
  steps: IJobApplicationCardStep[];
  notes: IJobApplicationCardNote[];
}

/** One thing done on a card: when, and by whom. */
export interface IRecruitmentCardAction {
  at: string;
  byName: string | null;
}

/** A test, from HR's or the candidate's data. HR-only figures are null for the candidate. */
export interface IRecruitmentTestFacts {
  status: ECandidateTestStatus;
  questionCount: number;
  marksPerQuestion: number | null;
  totalMarks: number;
  passMarks: number | null;
  durationMinutes: number;
  /** "Basic, Intermediate"; only HR's card shows it, and only on tests sent with levels. */
  levelsLabel?: string | null;
  score: number | null;
  correctCount: number | null;
  answeredCount: number | null;
  sent: IRecruitmentCardAction;
  startedAt: string | null;
  submittedAt: string | null;
  isAutoSubmitted: boolean;
  autoSubmitReason: ECandidateAutoSubmitReason | null;
  tabSwitchCount: number;
  tabSwitchLimit: number | null;
  /** HR's first pass, fail or cancel, with its note. */
  decision:
    | (IRecruitmentCardAction & {
        status: ECandidateTestStatus;
        note: string | null;
      })
    | null;
  resultChanges: (IRecruitmentCardAction & {
    from: ECandidateTestStatus;
    to: ECandidateTestStatus;
    reason: string;
  })[];
}

/** An interview round, from HR's or the candidate's data. Feedback and holds are HR-only. */
export interface IRecruitmentInterviewFacts {
  status: EInterviewStatus;
  roundNumber: number;
  roundType: EInterviewRoundType;
  scheduledAt: string;
  durationMinutes: number;
  mode: EInterviewMode;
  interviewerName: string;
  location: string | null;
  meetingLink: string | null;
  candidateNote: string | null;
  scheduled: IRecruitmentCardAction | null;
  completedAt: string | null;
  reschedules: (IRecruitmentCardAction & {
    reason: string;
    scheduledAt: string;
  })[];
  hold: (IRecruitmentCardAction & { note: string | null }) | null;
  /** The first decision; a correction does not relabel it. */
  result:
    | (IRecruitmentCardAction & {
        status: EInterviewStatus;
        note: string | null;
      })
    | null;
  resultChanges: (IRecruitmentCardAction & {
    from: EInterviewStatus;
    to: EInterviewStatus;
    reason: string;
  })[];
  cancel: (IRecruitmentCardAction & { reason: string | null }) | null;
  rating: number | null;
  feedback: (IRecruitmentCardAction & { text: string }) | null;
}

/** One step of the appointment letter. */
export interface IRecruitmentJoiningEvent {
  kind: EJoiningEventKind;
  at: string;
  actorType: EOfferActorType;
  actorName: string;
  note: string | null;
}

/** The appointment letter, from HR's or the candidate's data. */
export interface IRecruitmentJoiningFacts {
  joiningDate: string;
  refNumber: string | null;
  issuedAt: string | null;
  acceptedAt: string | null;
  joinedAt: string | null;
  employeeId: string | null;
  /** The code the candidate gets on joining, for HR. */
  nextEmployeeId: string | null;
  designation: string | null;
  workLocation: string | null;
  events: IRecruitmentJoiningEvent[];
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
export interface IJobApplicationHistoryStep extends IJobApplicationCardStep {
  iconBox: string;
  /** Over the note, when it is more than a remark. */
  noteLabel: string | null;
  note: string | null;
}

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

/** Classes of a stage card by its tone. */
export interface IJobApplicationStageToneStyle {
  pill: string;
  icon: string;
  dot: string;
}
