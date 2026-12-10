import {
  CAREER_INTERVIEW_STATUS_META,
  CAREER_INTERVIEW_TEXT,
  INTERVIEW_MODE_META,
  INTERVIEW_ROUND_LABELS,
} from '../constants/career-interview.constants';
import { ICandidateInterviewDto } from '../types/candidate-application.dto';
import {
  EInterviewMode,
  EInterviewStatus,
} from '../types/candidate-interview.enum';
import {
  ICareerActionNote,
  ICareerInterviewCard,
} from '../types/candidate.interface';
import { toActionByLine } from './career-date.util';

const interviewTimeLabel = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

/** "Mon, 15 Dec 2026, 10:30 am"; HR's screens use it too. */
export const formatInterviewTime = (value: string): string =>
  interviewTimeLabel.format(new Date(value));

/** Reschedule, cancellation and result, each as "<note> / <action> by <name> · <when>". */
const toNotes = (interview: ICandidateInterviewDto): ICareerActionNote[] => {
  const text = CAREER_INTERVIEW_TEXT;
  const notes: ICareerActionNote[] = [];
  const { rescheduled, cancelled, result } = interview;
  if (rescheduled && interview.status === EInterviewStatus.SCHEDULED) {
    notes.push({
      note: rescheduled.reason,
      byLine: toActionByLine(
        text.ACTION.RESCHEDULED,
        rescheduled.byName,
        rescheduled.at
      ),
    });
  }
  if (cancelled) {
    notes.push({
      note: cancelled.reason ?? text.CANCELLED_AUTOMATICALLY,
      byLine: cancelled.byName
        ? toActionByLine(text.ACTION.CANCELLED, cancelled.byName, cancelled.at)
        : formatInterviewTime(cancelled.at),
    });
  }
  if (result) {
    notes.push({
      note: result.note ?? '',
      byLine: toActionByLine(
        CAREER_INTERVIEW_STATUS_META[interview.status].label,
        result.byName,
        result.at
      ),
    });
  }
  return notes;
};

export const toInterviewCard = (
  interview: ICandidateInterviewDto
): ICareerInterviewCard => {
  const mode = INTERVIEW_MODE_META[interview.mode];
  return {
    id: interview.id,
    title: CAREER_INTERVIEW_TEXT.TITLE(
      interview.roundNumber,
      INTERVIEW_ROUND_LABELS[interview.roundType]
    ),
    statusMeta: CAREER_INTERVIEW_STATUS_META[interview.status],
    isCancelled: interview.status === EInterviewStatus.CANCELLED,
    when: formatInterviewTime(interview.scheduledAt),
    duration: CAREER_INTERVIEW_TEXT.DURATION(interview.durationMinutes),
    modeLabel: mode.label,
    modeIcon: mode.icon,
    interviewerName: interview.interviewerName,
    location: interview.location,
    meetingLink: interview.meetingLink,
    isPhone: interview.mode === EInterviewMode.PHONE,
    candidateNote: interview.candidateNote,
    notes: toNotes(interview),
  };
};
