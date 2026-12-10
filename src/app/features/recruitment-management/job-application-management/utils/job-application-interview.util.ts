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
  JOB_APPLICATION_HISTORY_TEXT,
  JOB_APPLICATION_INTERVIEW_ACTION_BUTTONS,
  JOB_APPLICATION_INTERVIEW_ACTIONS_BY_STATUS,
  JOB_APPLICATION_INTERVIEW_LIMITS,
  JOB_APPLICATION_INTERVIEW_LINK_PATTERN,
  JOB_APPLICATION_INTERVIEW_MESSAGES,
  JOB_APPLICATION_INTERVIEW_STATUS_LABELS,
  JOB_APPLICATION_OPEN_INTERVIEW_STATUSES,
} from '../constants';
import { EJobApplicationInterviewAction } from '../types/job-application.enum';
import {
  IJobApplicationInterviewDetailsRequestDto,
  IJobApplicationInterviewDto,
  IJobApplicationRescheduleInterviewRequestDto,
  IJobApplicationScheduleInterviewFormDto,
  IJobApplicationScheduleInterviewRequestDto,
} from '../types/job-application-interview.dto';
import {
  IJobApplicationInterviewActionButton,
  IJobApplicationInterviewView,
} from '../types/job-application-interview.interface';

const TEXT = JOB_APPLICATION_INTERVIEW_MESSAGES;

/** "Scheduled by Asha Verma · Mon, 15 Dec 2026, 10:30 am" */
const byLine = (action: string, name: string | null, at: string): string =>
  name
    ? `${action} ${JOB_APPLICATION_HISTORY_TEXT.BY(name)} · ${formatInterviewTime(at)}`
    : `${action} · ${formatInterviewTime(at)}`;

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

export const toJobApplicationInterviewView = (
  interview: IJobApplicationInterviewDto
): IJobApplicationInterviewView => {
  const mode = INTERVIEW_MODE_META[interview.mode];
  // The first decision: a later correction must not relabel it.
  const firstStatus = interview.resultChanges[0]?.from ?? interview.status;
  const resultLabel = TEXT.RESULT[firstStatus];
  return {
    id: interview.id,
    status: interview.status,
    title: TEXT.ROUND_TITLE(
      interview.roundNumber,
      INTERVIEW_ROUND_LABELS[interview.roundType]
    ),
    statusLabel: JOB_APPLICATION_INTERVIEW_STATUS_LABELS[interview.status],
    isCancelled: interview.status === EInterviewStatus.CANCELLED,
    when: formatInterviewTime(interview.scheduledAt),
    duration: TEXT.DURATION(interview.durationMinutes),
    modeLabel: mode.label,
    modeIcon: mode.icon,
    interviewerName: interview.interviewerName,
    location: interview.location,
    meetingLink: interview.meetingLink,
    candidateNote: interview.candidateNote,
    scheduledByLine: byLine(
      TEXT.SCHEDULED_BY,
      interview.scheduledByName,
      interview.createdAt
    ),
    reschedules: interview.reschedules.map(entry => ({
      note: entry.reason,
      byLine: byLine(
        TEXT.RESCHEDULED(
          formatInterviewTime(entry.previousScheduledAt),
          formatInterviewTime(entry.scheduledAt)
        ),
        entry.byName,
        entry.at
      ),
    })),
    cancel: interview.cancelledAt
      ? {
          note: interview.cancelReason ?? TEXT.CANCELLED_AUTOMATICALLY,
          byLine: byLine(
            TEXT.CANCELLED,
            interview.cancelledByName,
            interview.cancelledAt
          ),
        }
      : null,
    rating: interview.rating,
    feedback: interview.feedback,
    feedbackByLine: interview.feedbackAt
      ? byLine(TEXT.FEEDBACK_BY, interview.feedbackByName, interview.feedbackAt)
      : null,
    hold: interview.hold
      ? {
          note: interview.hold.note || null,
          byLine: byLine(
            TEXT.ON_HOLD,
            interview.hold.byName,
            interview.hold.at
          ),
        }
      : null,
    result:
      interview.result && resultLabel
        ? {
            label: resultLabel,
            isPassed: firstStatus === EInterviewStatus.PASSED,
            note: interview.result.note,
            byLine: byLine(
              resultLabel,
              interview.result.byName,
              interview.result.at
            ),
          }
        : null,
    actions: toActions(interview),
    resultChanges: interview.resultChanges.map(change => ({
      note: change.reason,
      byLine: byLine(
        TEXT.CHANGED(
          JOB_APPLICATION_INTERVIEW_STATUS_LABELS[change.from],
          JOB_APPLICATION_INTERVIEW_STATUS_LABELS[change.to]
        ),
        change.byName,
        change.at
      ),
    })),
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
