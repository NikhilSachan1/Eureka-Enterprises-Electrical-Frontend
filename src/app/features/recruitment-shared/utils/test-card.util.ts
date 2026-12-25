import { ECandidateTestStatus } from '@features/recruitment-shared/types/candidate-test.enum';
import { JOB_APPLICATION_CARD_VALUE_CLASS } from '@features/recruitment-shared/constants/job-application-card.constants';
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
  RECRUITMENT_TEST_CARD,
} from '../constants/recruitment-card.constants';
import { ERecruitmentViewer } from '../types/recruitment-card.enum';
import {
  IRecruitmentCardBody,
  IRecruitmentCardContext,
  IRecruitmentTestFacts,
} from '../types/recruitment-card.interface';
import {
  candidateLabel,
  cardTime,
  stepsInOrder,
} from './recruitment-card-base.util';

const CARD = RECRUITMENT_TEST_CARD;
const TONE = EJobApplicationCardNoteTone;

const toneOf = (status: ECandidateTestStatus): EJobApplicationCardNoteTone =>
  status === ECandidateTestStatus.PASSED
    ? TONE.SUCCESS
    : status === ECandidateTestStatus.FAILED
      ? TONE.DANGER
      : TONE.NEUTRAL;

/** Score, setup and, for HR, pass marks and answers. */
const testFields = (
  facts: IRecruitmentTestFacts,
  ctx: IRecruitmentCardContext
): IJobApplicationCardField[] => {
  const words = RECRUITMENT_CARD_VIEWER_TEXT[ctx.viewer];
  const isScored =
    facts.score !== null && facts.status !== ECandidateTestStatus.CANCELLED;
  const score = facts.score ?? 0;
  const percent = facts.totalMarks
    ? Math.round((score / facts.totalMarks) * 100)
    : 0;
  const isGood =
    facts.status === ECandidateTestStatus.PASSED ||
    (facts.status === ECandidateTestStatus.SUBMITTED &&
      facts.passMarks !== null &&
      score >= facts.passMarks);
  const isBad =
    facts.status === ECandidateTestStatus.FAILED ||
    (facts.status === ECandidateTestStatus.SUBMITTED &&
      facts.passMarks !== null &&
      score < facts.passMarks);
  return [
    {
      ...CARD.FIELD.SCORE,
      label: words.scoreLabel,
      value: isScored
        ? CARD.SCORE(score, facts.totalMarks, percent)
        : words.notScored,
      valueClass: !isScored
        ? undefined
        : isGood
          ? JOB_APPLICATION_CARD_VALUE_CLASS.GOOD
          : isBad
            ? JOB_APPLICATION_CARD_VALUE_CLASS.BAD
            : undefined,
    },
    ...(facts.passMarks === null
      ? []
      : [
          {
            ...CARD.FIELD.PASS_MARKS,
            value: `${facts.passMarks} / ${facts.totalMarks}`,
          },
        ]),
    ...(isScored && facts.answeredCount !== null
      ? [
          {
            ...CARD.FIELD.CORRECT,
            value: CARD.CORRECT(facts.correctCount ?? 0, facts.answeredCount),
          },
        ]
      : []),
    {
      ...CARD.FIELD.QUESTIONS,
      value: CARD.QUESTIONS(facts.questionCount, facts.marksPerQuestion),
    },
    ...(facts.levelsLabel
      ? [{ ...CARD.FIELD.LEVELS, value: facts.levelsLabel }]
      : []),
    { ...CARD.FIELD.TIME, value: CARD.MINUTES(facts.durationMinutes) },
  ];
};

/** One MCQ test's card body, the same for HR and the candidate. */
export const toTestCardBody = (
  facts: IRecruitmentTestFacts,
  ctx: IRecruitmentCardContext
): IRecruitmentCardBody => {
  const words = RECRUITMENT_CARD_VIEWER_TEXT[ctx.viewer];
  const word = (status: ECandidateTestStatus): string =>
    status === ECandidateTestStatus.PASSED
      ? words.passedWord
      : words.failedWord;
  const candidate = candidateLabel(ctx);
  const steps: { at: string; step: IJobApplicationCardStep }[] = [
    {
      at: facts.sent.at,
      step: toCardStep(
        CARD.STEP.SENT,
        cardTime(facts.sent.at),
        ctx.viewer === ERecruitmentViewer.HR ? facts.sent.byName : null,
        TONE.INFO
      ),
    },
  ];
  const notes: IJobApplicationCardNote[] = [];
  if (facts.startedAt) {
    steps.push({
      at: facts.startedAt,
      step: toCardStep(
        CARD.STEP.STARTED,
        cardTime(facts.startedAt),
        candidate,
        TONE.INFO
      ),
    });
  }
  if (facts.submittedAt) {
    steps.push({
      at: facts.submittedAt,
      step: facts.isAutoSubmitted
        ? toCardStep(
            CARD.STEP.AUTO_SUBMITTED,
            cardTime(facts.submittedAt),
            null,
            TONE.WARNING
          )
        : toCardStep(
            CARD.STEP.SUBMITTED,
            cardTime(facts.submittedAt),
            candidate,
            TONE.INFO
          ),
    });
  }
  if (facts.isAutoSubmitted && facts.autoSubmitReason) {
    notes.push(
      toCardNote({
        label: CARD.NOTE.AUTO_SUBMITTED,
        text: CARD.AUTO_SUBMIT_REASON[facts.autoSubmitReason],
        at: facts.submittedAt ? cardTime(facts.submittedAt) : null,
        tone: TONE.WARNING,
      })
    );
  }
  if (facts.tabSwitchCount) {
    notes.push(
      toCardNote({
        label: CARD.NOTE.TAB_SWITCH,
        text: CARD.TAB_SWITCHES(facts.tabSwitchCount, facts.tabSwitchLimit),
        tone: TONE.WARNING,
      })
    );
  }
  const { decision } = facts;
  if (decision) {
    const isCancelled = decision.status === ECandidateTestStatus.CANCELLED;
    steps.push({
      at: decision.at,
      step: toCardStep(
        isCancelled
          ? CARD.STEP.CANCELLED
          : decision.status === ECandidateTestStatus.PASSED
            ? { ...CARD.STEP.PASSED, label: word(decision.status) }
            : { ...CARD.STEP.FAILED, label: word(decision.status) },
        cardTime(decision.at),
        decision.byName,
        toneOf(decision.status)
      ),
    });
    if (decision.note) {
      notes.push(
        toCardNote({
          label: isCancelled
            ? CARD.NOTE.CANCELLED
            : decision.status === ECandidateTestStatus.PASSED
              ? CARD.NOTE.PASSED
              : CARD.NOTE.FAILED(word(decision.status)),
          text: decision.note,
          byName: decision.byName,
          at: cardTime(decision.at),
          tone: toneOf(decision.status),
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
  return { fields: testFields(facts, ctx), steps: stepsInOrder(steps), notes };
};
