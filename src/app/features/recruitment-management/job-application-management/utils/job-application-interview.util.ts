import {
  INTERVIEW_MODE_META,
  INTERVIEW_ROUND_LABELS,
} from '@features/career-portal/constants/career-interview.constants';
import {
  EInterviewMode,
  EInterviewStatus,
} from '@features/career-portal/types/candidate-interview.enum';
import { formatInterviewTime } from '@features/career-portal/utils/candidate-interview.util';
import {
  JOB_APPLICATION_INTERVIEW_ACTION_BUTTONS,
  JOB_APPLICATION_INTERVIEW_ACTIONS_BY_STATUS,
  JOB_APPLICATION_INTERVIEW_LIMITS,
  JOB_APPLICATION_INTERVIEW_LINK_PATTERN,
  JOB_APPLICATION_INTERVIEW_MESSAGES,
  JOB_APPLICATION_INTERVIEW_STATUS_LABELS,
  JOB_APPLICATION_OPEN_INTERVIEW_STATUSES,
} from '../constants';
import {
  EJobApplicationCardNoteTone,
  EJobApplicationInterviewAction,
} from '../types/job-application.enum';
import { JOB_APPLICATION_INTERVIEW_CARD } from '../constants/job-application-card.constants';
import {
  IJobApplicationCardField,
  IJobApplicationCardNote,
  IJobApplicationCardStep,
} from '../types/job-application.interface';
import { JOB_APPLICATION_ROUND_STAGE } from '../constants/job-application-stage.constants';
import { toCardNote, toCardStep } from './job-application-card.util';
import {
  IJobApplicationInterviewDetailsRequestDto,
  IJobApplicationInterviewDto,
  IJobApplicationRescheduleInterviewRequestDto,
  IJobApplicationScheduleInterviewFormDto,
  IJobApplicationScheduleInterviewRequestDto,
} from '../types/job-application-interview.dto';
import {
  IJobApplicationInterviewActionButton,
  IJobApplicationInterviewNote,
  IJobApplicationInterviewView,
} from '../types/job-application-interview.interface';

const TEXT = JOB_APPLICATION_INTERVIEW_MESSAGES;

/** What was done on a round, by whom and when. */
const entry = (
  action: string,
  byName: string | null,
  at: string,
  note: string | null = null
): IJobApplicationInterviewNote => ({
  note,
  action,
  byName,
  at: formatInterviewTime(at),
});

const toActions = (
  interview: IJobApplicationInterviewDto
): IJobApplicationInterviewActionButton[] => [
  ...JOB_APPLICATION_INTERVIEW_ACTIONS_BY_STATUS[interview.status].map(
    action => {
      const button = JOB_APPLICATION_INTERVIEW_ACTION_BUTTONS[action];
      return action === EJobApplicationInterviewAction.FEEDBACK &&
        interview.rating !== null
        ? { ...button, label: TEXT.EDIT_FEEDBACK }
        : button;
    }
  ),
  ...(interview.canChangeResult
    ? [
        JOB_APPLICATION_INTERVIEW_ACTION_BUTTONS[
          EJobApplicationInterviewAction.CHANGE_RESULT
        ],
      ]
    : []),
];

/** Deciding again after a correction put it on hold: a reason is required. */
export const isResultCorrection = (
  interview: IJobApplicationInterviewDto
): boolean =>
  interview.status === EInterviewStatus.ON_HOLD && interview.result !== null;

type TInterviewViewBase = Omit<
  IJobApplicationInterviewView,
  'fields' | 'notes' | 'steps'
>;

/** When, how long, how, who, where and the rating, as labelled values. */
const interviewCardFields = (
  view: TInterviewViewBase
): IJobApplicationCardField[] => {
  const card = JOB_APPLICATION_INTERVIEW_CARD;
  return [
    { ...card.WHEN, value: view.when },
    { ...card.DURATION, value: view.duration },
    { ...card.MODE, icon: view.modeIcon, value: view.modeLabel },
    { ...card.INTERVIEWER, value: view.interviewerName },
    ...(view.meetingLink
      ? [{ ...card.LINK, value: view.meetingLink, href: view.meetingLink }]
      : []),
    ...(view.location ? [{ ...card.LOCATION, value: view.location }] : []),
    ...(view.rating === null
      ? []
      : [{ ...card.RATING, value: card.RATING_VALUE(view.rating) }]),
  ];
};

/** A note on the card; the action shows under the name when it says more than the label. */
const note = (
  label: string,
  item: IJobApplicationInterviewNote,
  tone: EJobApplicationCardNoteTone
): IJobApplicationCardNote =>
  toCardNote({
    label,
    detail: item.action === label ? null : item.action,
    text: item.note ?? '',
    byName: item.byName,
    at: item.at,
    tone,
  });

/** Scheduled, held, feedback, result or hold, cancelled: in order. */
const interviewCardSteps = (
  view: TInterviewViewBase
): IJobApplicationCardStep[] => {
  const step = JOB_APPLICATION_INTERVIEW_CARD.STEP;
  const tone = EJobApplicationCardNoteTone;
  const of = (
    base: { label: string; icon: string },
    item: IJobApplicationInterviewNote,
    stepTone: EJobApplicationCardNoteTone
  ): IJobApplicationCardStep =>
    toCardStep(base, item.at, item.byName, stepTone);
  return [
    of(step.SCHEDULED, view.scheduled, tone.INFO),
    ...(view.completed ? [of(step.HELD, view.completed, tone.INFO)] : []),
    ...(view.feedbackBy
      ? [of(step.FEEDBACK, view.feedbackBy, tone.INTERNAL)]
      : []),
    ...(view.hold ? [of(step.ON_HOLD, view.hold, tone.WARNING)] : []),
    ...(view.result
      ? [
          of(
            view.result.isPassed ? step.PASSED : step.FAILED,
            view.result,
            view.result.isPassed ? tone.SUCCESS : tone.DANGER
          ),
        ]
      : []),
    ...(view.cancel ? [of(step.CANCELLED, view.cancel, tone.NEUTRAL)] : []),
  ];
};

/** What was said on the round, oldest first; the feedback last. */
const interviewCardNotes = (
  view: TInterviewViewBase
): IJobApplicationCardNote[] => {
  const card = JOB_APPLICATION_INTERVIEW_CARD;
  const tone = EJobApplicationCardNoteTone;
  return [
    ...(view.candidateNote
      ? [
          note(
            card.NOTE_FOR_CANDIDATE,
            { ...view.scheduled, note: view.candidateNote },
            tone.INFO
          ),
        ]
      : []),
    ...view.reschedules.map(item => note(card.RESCHEDULED, item, tone.NEUTRAL)),
    ...(view.hold ? [note(card.ON_HOLD, view.hold, tone.WARNING)] : []),
    ...(view.result
      ? [
          note(
            card.RESULT,
            view.result,
            view.result.isPassed ? tone.SUCCESS : tone.DANGER
          ),
        ]
      : []),
    ...view.resultChanges.map(item =>
      note(card.RESULT_CHANGED, item, tone.WARNING)
    ),
    ...(view.cancel ? [note(card.CANCELLED, view.cancel, tone.NEUTRAL)] : []),
    ...(view.feedback && view.feedbackBy
      ? [
          note(
            card.FEEDBACK,
            { ...view.feedbackBy, note: view.feedback },
            tone.INTERNAL
          ),
        ]
      : []),
  ].filter(item => item.text);
};

export const toJobApplicationInterviewView = (
  interview: IJobApplicationInterviewDto,
  now: number = Date.now()
): IJobApplicationInterviewView => {
  const base = toInterviewViewBase(interview, now);
  return {
    ...base,
    fields: interviewCardFields(base),
    notes: interviewCardNotes(base),
    steps: interviewCardSteps(base),
  };
};

const toInterviewViewBase = (
  interview: IJobApplicationInterviewDto,
  now: number
): TInterviewViewBase => {
  const mode = INTERVIEW_MODE_META[interview.mode];
  // The first decision: a later correction must not relabel it.
  const firstStatus = interview.resultChanges[0]?.from ?? interview.status;
  const resultLabel = TEXT.RESULT[firstStatus];
  return {
    id: interview.id,
    createdAt: interview.createdAt,
    status: interview.status,
    title: TEXT.ROUND_TITLE(
      interview.roundNumber,
      INTERVIEW_ROUND_LABELS[interview.roundType]
    ),
    statusLabel: JOB_APPLICATION_ROUND_STAGE[interview.status].label,
    statusTone: JOB_APPLICATION_ROUND_STAGE[interview.status].tone,
    isCancelled: interview.status === EInterviewStatus.CANCELLED,
    when: formatInterviewTime(interview.scheduledAt),
    isUpcoming:
      interview.status === EInterviewStatus.SCHEDULED &&
      new Date(interview.scheduledAt).getTime() > now,
    duration: TEXT.DURATION(interview.durationMinutes),
    modeLabel: mode.label,
    modeIcon: mode.icon,
    interviewerName: interview.interviewerName,
    location: interview.location,
    meetingLink: interview.meetingLink,
    candidateNote: interview.candidateNote,
    scheduled: entry(
      TEXT.SCHEDULED_BY,
      interview.scheduledByName,
      interview.createdAt
    ),
    completed: interview.completedAt
      ? entry(
          JOB_APPLICATION_INTERVIEW_CARD.STEP.HELD.label,
          null,
          interview.completedAt
        )
      : null,
    reschedules: interview.reschedules.map(item =>
      entry(
        TEXT.RESCHEDULED(
          formatInterviewTime(item.previousScheduledAt),
          formatInterviewTime(item.scheduledAt)
        ),
        item.byName,
        item.at,
        item.reason
      )
    ),
    cancel: interview.cancelledAt
      ? entry(
          TEXT.CANCELLED,
          interview.cancelledByName,
          interview.cancelledAt,
          interview.cancelReason ?? TEXT.CANCELLED_AUTOMATICALLY
        )
      : null,
    rating: interview.rating,
    feedback: interview.feedback,
    feedbackBy: interview.feedbackAt
      ? entry(TEXT.FEEDBACK_BY, interview.feedbackByName, interview.feedbackAt)
      : null,
    hold: interview.hold
      ? entry(
          TEXT.ON_HOLD,
          interview.hold.byName,
          interview.hold.at,
          interview.hold.note || null
        )
      : null,
    result:
      interview.result && resultLabel
        ? {
            ...entry(
              resultLabel,
              interview.result.byName,
              interview.result.at,
              interview.result.note
            ),
            label: resultLabel,
            isPassed: firstStatus === EInterviewStatus.PASSED,
          }
        : null,
    actions: toActions(interview),
    resultChanges: interview.resultChanges.map(change =>
      entry(
        TEXT.CHANGED(
          JOB_APPLICATION_INTERVIEW_STATUS_LABELS[change.from],
          JOB_APPLICATION_INTERVIEW_STATUS_LABELS[change.to]
        ),
        change.byName,
        change.at,
        change.reason
      )
    ),
  };
};

/** Trimmed text, or null when empty. */
const blankToNull = (value: string | null | undefined): string | null => {
  const trimmed = value?.trim();
  return trimmed?.length ? trimmed : null;
};

/** No round is waiting for a result. */
export const canScheduleNextRound = (
  interviews: IJobApplicationInterviewDto[]
): boolean =>
  !interviews.some(interview =>
    JOB_APPLICATION_OPEN_INTERVIEW_STATUSES.includes(interview.status)
  );

/** The latest round that was not cancelled was passed: an offer can go out (the API checks the same). */
export const isLatestRoundPassed = (
  interviews: IJobApplicationInterviewDto[]
): boolean =>
  [...interviews]
    .reverse()
    .find(interview => interview.status !== EInterviewStatus.CANCELLED)
    ?.status === EInterviewStatus.PASSED;

/** The form filled with a round's current details, for a reschedule. */
export const toScheduleFormValues = (
  interview: IJobApplicationInterviewDto
): Partial<IJobApplicationScheduleInterviewFormDto> => ({
  roundType: interview.roundType,
  scheduledAt: new Date(interview.scheduledAt),
  durationMinutes: interview.durationMinutes,
  mode: interview.mode,
  location: interview.location,
  meetingLink: interview.meetingLink,
  isExternalInterviewer: !interview.interviewerUserId,
  interviewerUserId: interview.interviewerUserId,
  interviewerName: interview.interviewerUserId
    ? null
    : interview.interviewerName,
  candidateNote: interview.candidateNote,
  reason: null,
});

/** Checks what the form cannot (mode-specific fields, interviewer, future time). */
const toDetails = (
  data: IJobApplicationScheduleInterviewFormDto
):
  | { details: IJobApplicationInterviewDetailsRequestDto }
  | { problem: string } => {
  const errors = TEXT.ERROR;
  const { scheduledAt, mode } = data;
  if (
    !scheduledAt ||
    scheduledAt.getTime() <
      Date.now() - JOB_APPLICATION_INTERVIEW_LIMITS.PAST_GRACE_MS
  ) {
    return { problem: errors.IN_PAST };
  }
  const location = blankToNull(data.location);
  const meetingLink = blankToNull(data.meetingLink);
  if (mode === EInterviewMode.IN_PERSON && !location) {
    return { problem: errors.LOCATION };
  }
  if (mode === EInterviewMode.VIDEO) {
    if (!meetingLink) {
      return { problem: errors.LINK };
    }
    if (!JOB_APPLICATION_INTERVIEW_LINK_PATTERN.test(meetingLink)) {
      return { problem: errors.LINK_FORMAT };
    }
  }
  const interviewerName = blankToNull(data.interviewerName);
  const interviewerUserId = data.isExternalInterviewer
    ? null
    : data.interviewerUserId;
  if (data.isExternalInterviewer ? !interviewerName : !interviewerUserId) {
    return { problem: errors.INTERVIEWER };
  }
  return {
    details: {
      scheduledAt: scheduledAt.toISOString(),
      durationMinutes: data.durationMinutes ?? 0,
      mode: mode ?? EInterviewMode.IN_PERSON,
      location: mode === EInterviewMode.IN_PERSON ? location : null,
      meetingLink: mode === EInterviewMode.VIDEO ? meetingLink : null,
      interviewerUserId,
      interviewerName: data.isExternalInterviewer ? interviewerName : null,
      candidateNote: data.candidateNote,
    },
  };
};

export const toScheduleInterviewRequest = (
  data: IJobApplicationScheduleInterviewFormDto
):
  | { request: IJobApplicationScheduleInterviewRequestDto }
  | { problem: string } => {
  const result = toDetails(data);
  if ('problem' in result) {
    return result;
  }
  if (!data.roundType) {
    return { problem: TEXT.ERROR.ROUND };
  }
  return { request: { roundType: data.roundType, ...result.details } };
};

export const toRescheduleInterviewRequest = (
  data: IJobApplicationScheduleInterviewFormDto
):
  | { request: IJobApplicationRescheduleInterviewRequestDto }
  | { problem: string } => {
  const reason = data.reason?.trim();
  if (!reason) {
    return { problem: TEXT.ERROR.REASON };
  }
  const result = toDetails(data);
  return 'problem' in result
    ? result
    : { request: { ...result.details, reason } };
};
