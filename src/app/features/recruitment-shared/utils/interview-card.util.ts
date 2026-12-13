import { INTERVIEW_MODE_META } from '@features/recruitment-shared/constants/interview.constants';
import { EInterviewStatus } from '@features/recruitment-shared/types/candidate-interview.enum';
import { formatInterviewTime } from '@features/recruitment-shared/utils/candidate-interview.util';
import { EJobApplicationCardNoteTone } from '@features/recruitment-shared/types/recruitment-card.enum';
import {
  IJobApplicationCardField,
  IJobApplicationCardNote,
  IJobApplicationCardStep,
} from '@features/recruitment-shared/types/recruitment-card.interface';
import {
  toCardNote,
  toCardStep,
} from '@features/recruitment-shared/utils/job-application-card.util';
import {
  RECRUITMENT_CARD_VIEWER_TEXT,
  RECRUITMENT_INTERVIEW_CARD,
} from '../constants/recruitment-card.constants';
import { ERecruitmentViewer } from '../types/recruitment-card.enum';
import {
  IRecruitmentCardBody,
  IRecruitmentCardContext,
  IRecruitmentInterviewFacts,
} from '../types/recruitment-card.interface';
import { cardTime, stepsInOrder } from './recruitment-card-base.util';

const CARD = RECRUITMENT_INTERVIEW_CARD;
const TONE = EJobApplicationCardNoteTone;

const toneOf = (status: EInterviewStatus): EJobApplicationCardNoteTone =>
  status === EInterviewStatus.PASSED
    ? TONE.SUCCESS
    : status === EInterviewStatus.FAILED
      ? TONE.DANGER
      : TONE.WARNING;

/** When, how long, how, who, where; HR also sees the internal rating. */
const interviewFields = (
  facts: IRecruitmentInterviewFacts,
  ctx: IRecruitmentCardContext
): IJobApplicationCardField[] => {
  const mode = INTERVIEW_MODE_META[facts.mode];
  const isCancelled = facts.status === EInterviewStatus.CANCELLED;
  return [
    { ...CARD.FIELD.WHEN, value: formatInterviewTime(facts.scheduledAt) },
    { ...CARD.FIELD.DURATION, value: CARD.DURATION(facts.durationMinutes) },
    { ...CARD.FIELD.MODE, icon: mode.icon, value: mode.label },
    { ...CARD.FIELD.INTERVIEWER, value: facts.interviewerName },
    ...(facts.meetingLink && !isCancelled
      ? [
          {
            ...CARD.FIELD.LINK,
            value: facts.meetingLink,
            href: facts.meetingLink,
          },
        ]
      : []),
    ...(facts.location && !isCancelled
      ? [{ ...CARD.FIELD.LOCATION, value: facts.location }]
      : []),
    ...(ctx.viewer === ERecruitmentViewer.HR && facts.rating !== null
      ? [{ ...CARD.FIELD.RATING, value: CARD.RATING(facts.rating) }]
      : []),
  ];
};

/** One interview round's card body, the same for HR and the candidate; feedback stays with HR. */
export const toInterviewCardBody = (
  facts: IRecruitmentInterviewFacts,
  ctx: IRecruitmentCardContext
): IRecruitmentCardBody => {
  const words = RECRUITMENT_CARD_VIEWER_TEXT[ctx.viewer];
  const isHr = ctx.viewer === ERecruitmentViewer.HR;
  const word = (status: EInterviewStatus): string =>
    status === EInterviewStatus.PASSED
      ? words.passedWord
      : status === EInterviewStatus.FAILED
        ? words.failedWord
        : CARD.NOTE.ON_HOLD;
  const steps: { at: string; step: IJobApplicationCardStep }[] = [];
  const notes: IJobApplicationCardNote[] = [];
  if (facts.scheduled) {
    steps.push({
      at: facts.scheduled.at,
      step: toCardStep(
        CARD.STEP.SCHEDULED,
        cardTime(facts.scheduled.at),
        facts.scheduled.byName,
        TONE.INFO
      ),
    });
  }
  if (facts.candidateNote) {
    notes.push(
      toCardNote({
        label: words.noteForCandidate,
        text: facts.candidateNote,
        byName: facts.scheduled?.byName ?? null,
        at: facts.scheduled ? cardTime(facts.scheduled.at) : null,
        tone: TONE.INFO,
      })
    );
  }
  facts.reschedules.forEach(item => {
    steps.push({
      at: item.at,
      step: toCardStep(
        CARD.STEP.RESCHEDULED,
        cardTime(item.at),
        item.byName,
        TONE.WARNING
      ),
    });
    notes.push(
      toCardNote({
        label: CARD.NOTE.RESCHEDULED,
        detail: CARD.NOTE.RESCHEDULED_DETAIL(
          formatInterviewTime(item.scheduledAt)
        ),
        text: item.reason,
        byName: item.byName,
        at: cardTime(item.at),
        tone: TONE.WARNING,
      })
    );
  });
  if (facts.completedAt) {
    steps.push({
      at: facts.completedAt,
      step: toCardStep(
        CARD.STEP.HELD,
        cardTime(facts.completedAt),
        null,
        TONE.INFO
      ),
    });
  }
  if (isHr && facts.feedback) {
    steps.push({
      at: facts.feedback.at,
      step: toCardStep(
        CARD.STEP.FEEDBACK,
        cardTime(facts.feedback.at),
        facts.feedback.byName,
        TONE.INTERNAL
      ),
    });
  }
  if (facts.hold) {
    steps.push({
      at: facts.hold.at,
      step: toCardStep(
        CARD.STEP.ON_HOLD,
        cardTime(facts.hold.at),
        facts.hold.byName,
        TONE.WARNING
      ),
    });
    if (facts.hold.note) {
      notes.push(
        toCardNote({
          label: CARD.NOTE.ON_HOLD,
          text: facts.hold.note,
          byName: facts.hold.byName,
          at: cardTime(facts.hold.at),
          tone: TONE.WARNING,
        })
      );
    }
  }
  const { result } = facts;
  if (result) {
    steps.push({
      at: result.at,
      step: toCardStep(
        result.status === EInterviewStatus.PASSED
          ? { ...CARD.STEP.PASSED, label: word(result.status) }
          : { ...CARD.STEP.FAILED, label: word(result.status) },
        cardTime(result.at),
        result.byName,
        toneOf(result.status)
      ),
    });
    if (result.note) {
      notes.push(
        toCardNote({
          label: CARD.NOTE.RESULT(word(result.status)),
          text: result.note,
          byName: result.byName,
          at: cardTime(result.at),
          tone: toneOf(result.status),
        })
      );
    }
  }
  facts.resultChanges.forEach(change => {
    steps.push({
      at: change.at,
      step: toCardStep(
        CARD.STEP.CHANGED(word(change.to)),
        cardTime(change.at),
        change.byName,
        toneOf(change.to)
      ),
    });
    notes.push(
      toCardNote({
        label: CARD.NOTE.CHANGED(word(change.from), word(change.to)),
        text: change.reason,
        byName: change.byName,
        at: cardTime(change.at),
        tone: TONE.WARNING,
      })
    );
  });
  if (facts.cancel) {
    steps.push({
      at: facts.cancel.at,
      step: toCardStep(
        CARD.STEP.CANCELLED,
        cardTime(facts.cancel.at),
        facts.cancel.byName,
        TONE.NEUTRAL
      ),
    });
    notes.push(
      toCardNote({
        label: CARD.NOTE.CANCELLED,
        text: facts.cancel.reason ?? CARD.NOTE.CANCELLED_AUTOMATICALLY,
        byName: facts.cancel.byName,
        at: cardTime(facts.cancel.at),
        tone: TONE.NEUTRAL,
      })
    );
  }
  if (isHr && facts.feedback) {
    notes.push(
      toCardNote({
        label: CARD.NOTE.FEEDBACK,
        text: facts.feedback.text,
        byName: facts.feedback.byName,
        at: cardTime(facts.feedback.at),
        tone: TONE.INTERNAL,
      })
    );
  }
  return {
    fields: interviewFields(facts, ctx),
    steps: stepsInOrder(steps),
    notes,
  };
};
