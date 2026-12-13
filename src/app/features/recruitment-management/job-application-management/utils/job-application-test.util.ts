import { toActionByLine } from '@features/career-portal/utils/career-date.util';
import {
  ECandidateAutoSubmitReason,
  ECandidateTestStatus,
} from '@features/career-portal/types/candidate-test.enum';
import {
  JOB_APPLICATION_CANCELLABLE_TEST_STATUSES,
  JOB_APPLICATION_OPEN_TEST_STATUSES,
  JOB_APPLICATION_SCORED_TEST_STATUSES,
  JOB_APPLICATION_TEST_MESSAGES,
  JOB_APPLICATION_TEST_OPTION_LETTERS,
  JOB_APPLICATION_TEST_SINGLE_SHARE,
  JOB_APPLICATION_TEST_STATUS_LABELS,
} from '../constants/job-application-test.constants';
import {
  IJobApplicationBankSizeResponseDto,
  IJobApplicationSendTestFormDto,
  IJobApplicationSendTestRequestDto,
  IJobApplicationTestDto,
  IJobApplicationTestReviewDto,
} from '../types/job-application-test.dto';
import {
  EJobApplicationAnswerFilter,
  EJobApplicationCardNoteTone,
  EJobApplicationStageTone,
} from '../types/job-application.enum';
import {
  JOB_APPLICATION_CARD_VALUE_CLASS,
  JOB_APPLICATION_TEST_CARD,
} from '../constants/job-application-card.constants';
import {
  IJobApplicationCardField,
  IJobApplicationCardNote,
  IJobApplicationCardStep,
} from '../types/job-application.interface';
import { JOB_APPLICATION_TEST_STAGE } from '../constants/job-application-stage.constants';
import { toCardNote, toCardStep } from './job-application-card.util';
import {
  IJobApplicationSendTestSummary,
  IJobApplicationTestReviewItem,
  IJobApplicationTestTimelineItem,
  IJobApplicationTestView,
} from '../types/job-application-test.interface';

const dateTimeLabel = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

const at = (value: string): string => dateTimeLabel.format(new Date(value));

const byName = (name: string | null): string => (name ? ` by ${name}` : '');

const toTimeline = (
  test: IJobApplicationTestDto
): IJobApplicationTestTimelineItem[] =>
  [
    { label: 'Sent', value: `${at(test.sentAt)}${byName(test.sentByName)}` },
    test.startedAt ? { label: 'Started', value: at(test.startedAt) } : null,
    test.submittedAt
      ? {
          label: 'Submitted',
          value: `${at(test.submittedAt)}${
            test.isAutoSubmitted
              ? JOB_APPLICATION_TEST_MESSAGES.AUTO_SUBMIT_SUFFIX[
                  test.autoSubmitReason ?? ECandidateAutoSubmitReason.TIME_UP
                ]
              : ''
          }`,
        }
      : null,
    test.decidedAt
      ? {
          label: resultWord(firstDecision(test)),
          value: `${at(test.decidedAt)}${byName(test.decidedByName)}`,
        }
      : null,
    test.cancelledAt
      ? {
          label: 'Cancelled',
          value: `${at(test.cancelledAt)}${byName(test.decidedByName)}`,
        }
      : null,
  ].filter((item): item is IJobApplicationTestTimelineItem => item !== null);

const optionLabel = (options: string[], indexes: number[]): string =>
  indexes
    .map(
      index =>
        `${JOB_APPLICATION_TEST_OPTION_LETTERS[index] ?? ''}. ${options[index] ?? ''}`
    )
    .join(', ');

const toReviewItem = (
  item: IJobApplicationTestReviewDto,
  index: number
): IJobApplicationTestReviewItem => ({
  id: item.id,
  number: index + 1,
  question: item.question,
  options: item.options.map((text, optionIndex) => ({
    letter: JOB_APPLICATION_TEST_OPTION_LETTERS[optionIndex] ?? '',
    text,
    isCorrect: item.correctIndexes.includes(optionIndex),
    isChosen: item.chosenIndexes.includes(optionIndex),
  })),
  isCorrect: item.isCorrect,
  isSkipped: item.chosenIndexes.length === 0,
  isMultiple: item.correctIndexes.length > 1,
  chosenLabel: item.chosenIndexes.length
    ? optionLabel(item.options, item.chosenIndexes)
    : null,
  correctLabel: optionLabel(item.options, item.correctIndexes),
});

/** Passed or failed as first decided: a later correction must not relabel the note written then. */
const firstDecision = (test: IJobApplicationTestDto): ECandidateTestStatus =>
  test.resultChanges[0]?.from ?? test.status;

const resultWord = (status: ECandidateTestStatus): string =>
  status === ECandidateTestStatus.PASSED
    ? JOB_APPLICATION_TEST_CARD.RESULT_WORD.PASSED
    : JOB_APPLICATION_TEST_CARD.RESULT_WORD.FAILED;

/** Sent, started, submitted, then passed, failed or cancelled: when and by whom. */
const testCardSteps = (
  test: IJobApplicationTestDto,
  candidateName: string
): IJobApplicationCardStep[] => {
  const step = JOB_APPLICATION_TEST_CARD.STEP;
  const tone = EJobApplicationCardNoteTone;
  const steps: IJobApplicationCardStep[] = [
    toCardStep(step.SENT, at(test.sentAt), test.sentByName, tone.INFO),
  ];
  if (test.startedAt) {
    steps.push(
      toCardStep(step.STARTED, at(test.startedAt), candidateName, tone.INFO)
    );
  }
  if (test.submittedAt) {
    steps.push(
      test.isAutoSubmitted
        ? toCardStep(
            {
              ...step.AUTO_SUBMITTED,
              label: `${step.AUTO_SUBMITTED.label}${
                JOB_APPLICATION_TEST_MESSAGES.AUTO_SUBMIT_SUFFIX[
                  test.autoSubmitReason ?? ECandidateAutoSubmitReason.TIME_UP
                ]
              }`,
            },
            at(test.submittedAt),
            null,
            tone.WARNING
          )
        : toCardStep(
            step.SUBMITTED,
            at(test.submittedAt),
            candidateName,
            tone.INFO
          )
    );
  }
  if (test.decidedAt) {
    // The first decision; each correction after it is its own step.
    const isPassed = firstDecision(test) === ECandidateTestStatus.PASSED;
    steps.push(
      toCardStep(
        isPassed ? step.PASSED : step.FAILED,
        at(test.decidedAt),
        test.decidedByName,
        isPassed ? tone.SUCCESS : tone.DANGER
      )
    );
    for (const change of test.resultChanges) {
      steps.push(
        toCardStep(
          step.CHANGED(resultWord(change.to)),
          at(change.at),
          change.byName,
          change.to === ECandidateTestStatus.PASSED ? tone.SUCCESS : tone.DANGER
        )
      );
    }
  }
  if (test.cancelledAt) {
    steps.push(
      toCardStep(
        step.CANCELLED,
        at(test.cancelledAt),
        test.decidedByName,
        tone.NEUTRAL
      )
    );
  }
  return steps;
};

/** Score, pass marks and setup, as labelled values. */
const testCardFields = (
  test: IJobApplicationTestDto,
  isScored: boolean
): IJobApplicationCardField[] => {
  const card = JOB_APPLICATION_TEST_CARD;
  const score = test.score ?? 0;
  const percent = test.totalMarks
    ? Math.round((score / test.totalMarks) * 100)
    : 0;
  return [
    {
      ...card.SCORE,
      value: isScored
        ? card.SCORE_VALUE(`${score} / ${test.totalMarks}`, percent)
        : card.NOT_SCORED,
      valueClass: isScored
        ? score >= test.passMarks
          ? JOB_APPLICATION_CARD_VALUE_CLASS.GOOD
          : JOB_APPLICATION_CARD_VALUE_CLASS.BAD
        : undefined,
    },
    { ...card.PASS_MARKS, value: `${test.passMarks} / ${test.totalMarks}` },
    ...(isScored
      ? [
          {
            ...card.CORRECT,
            value: `${test.correctCount ?? 0} correct · ${test.answeredCount} answered`,
          },
        ]
      : []),
    {
      ...card.QUESTIONS,
      value: card.QUESTIONS_VALUE(test.questionCount, test.marksPerQuestion),
    },
    { ...card.TIME, value: card.MINUTES(test.durationMinutes) },
  ];
};

/** Tab switching, HR's note on the decision or the cancel, and every correction. */
const testCardNotes = (
  test: IJobApplicationTestDto
): IJobApplicationCardNote[] => {
  const card = JOB_APPLICATION_TEST_CARD;
  const tone = EJobApplicationCardNoteTone;
  const notes: IJobApplicationCardNote[] = [];
  if (test.tabSwitchCount) {
    notes.push(
      toCardNote({
        label: card.TAB_SWITCH,
        text: JOB_APPLICATION_TEST_MESSAGES.TAB_SWITCHES(test.tabSwitchCount),
        tone: tone.WARNING,
      })
    );
  }
  const noteAt = test.cancelledAt ?? test.decidedAt;
  if (test.note) {
    const decision =
      test.status === ECandidateTestStatus.CANCELLED
        ? test.status
        : firstDecision(test);
    const label =
      decision === ECandidateTestStatus.CANCELLED
        ? card.NOTE_LABEL.CANCELLED
        : decision === ECandidateTestStatus.FAILED
          ? card.NOTE_LABEL.FAILED
          : decision === ECandidateTestStatus.PASSED
            ? card.NOTE_LABEL.PASSED
            : card.NOTE;
    notes.push(
      toCardNote({
        label,
        text: test.note,
        byName: test.decidedByName,
        at: noteAt ? at(noteAt) : null,
        tone:
          decision === ECandidateTestStatus.PASSED
            ? tone.SUCCESS
            : decision === ECandidateTestStatus.FAILED
              ? tone.DANGER
              : tone.NEUTRAL,
      })
    );
  }
  for (const change of test.resultChanges) {
    notes.push(
      toCardNote({
        label: card.RESULT_CHANGE_LABEL(
          resultWord(change.from),
          resultWord(change.to)
        ),
        text: change.reason,
        byName: change.byName,
        at: at(change.at),
        tone: tone.WARNING,
      })
    );
  }
  return notes;
};

export const toJobApplicationTestView = (
  test: IJobApplicationTestDto,
  candidateName: string
): IJobApplicationTestView => {
  const isScored =
    JOB_APPLICATION_SCORED_TEST_STATUSES.includes(test.status) &&
    test.score !== null;
  const score = test.score ?? 0;
  const timeline = toTimeline(test);
  return {
    id: test.id,
    sentAt: test.sentAt,
    fields: testCardFields(test, isScored),
    notes: testCardNotes(test),
    steps: testCardSteps(test, candidateName),
    status: test.status,
    statusLabel: JOB_APPLICATION_TEST_STAGE[test.status].label,
    statusTone: JOB_APPLICATION_TEST_STAGE[test.status].tone,
    setupLabel: `${test.questionCount} questions · ${test.marksPerQuestion} mark${test.marksPerQuestion === 1 ? '' : 's'} each · ${test.durationMinutes} min`,
    scoreLabel: isScored ? `${score} / ${test.totalMarks}` : null,
    scorePercent:
      isScored && test.totalMarks
        ? Math.round((score / test.totalMarks) * 100)
        : null,
    passMarksLabel: `Pass marks ${test.passMarks} / ${test.totalMarks}`,
    isAbovePassMarks: isScored ? score >= test.passMarks : null,
    correctLabel: isScored
      ? `${test.correctCount ?? 0} of ${test.questionCount} correct · ${test.answeredCount} answered`
      : null,
    timeline,
    note: test.note,
    tabSwitchLabel: test.tabSwitchCount
      ? JOB_APPLICATION_TEST_MESSAGES.TAB_SWITCHES(test.tabSwitchCount)
      : null,
    canDecide: test.status === ECandidateTestStatus.SUBMITTED,
    canCancel: JOB_APPLICATION_CANCELLABLE_TEST_STATUSES.includes(test.status),
    canChangeResult: test.canChangeResult,
    changeTo: oppositeResult(test.status),
    changeToLabel: changeToLabel(test.status),
    changeToTone: changeToTone(test.status),
    resultChanges: test.resultChanges.map(change => ({
      note: change.reason,
      byLine: toActionByLine(
        JOB_APPLICATION_TEST_MESSAGES.CHANGED(
          JOB_APPLICATION_TEST_STATUS_LABELS[change.from],
          JOB_APPLICATION_TEST_STATUS_LABELS[change.to]
        ),
        change.byName,
        change.at
      ),
    })),
    review: test.review.map(toReviewItem),
  };
};

/** Passed ↔ failed; null for any other status. */
const oppositeResult = (
  status: ECandidateTestStatus
): ECandidateTestStatus | null => {
  switch (status) {
    case ECandidateTestStatus.PASSED:
      return ECandidateTestStatus.FAILED;
    case ECandidateTestStatus.FAILED:
      return ECandidateTestStatus.PASSED;
    default:
      return null;
  }
};

const changeToLabel = (status: ECandidateTestStatus): string | null => {
  const to = oppositeResult(status);
  return to ? JOB_APPLICATION_TEST_STAGE[to].label : null;
};

const changeToTone = (
  status: ECandidateTestStatus
): EJobApplicationStageTone | null => {
  const to = oppositeResult(status);
  return to ? JOB_APPLICATION_TEST_STAGE[to].tone : null;
};

/** No test is waiting on the candidate or on HR, and none was passed (a pass settles it). */
export const canSendAnotherTest = (tests: IJobApplicationTestDto[]): boolean =>
  !tests.some(
    test =>
      JOB_APPLICATION_OPEN_TEST_STATUSES.includes(test.status) ||
      test.status === ECandidateTestStatus.PASSED
  );

/** The latest test that was not cancelled was failed (tests come newest first). */
export const isLatestTestFailed = (tests: IJobApplicationTestDto[]): boolean =>
  tests.find(test => test.status !== ECandidateTestStatus.CANCELLED)?.status ===
  ECandidateTestStatus.FAILED;

export const hasPassedTest = (tests: IJobApplicationTestDto[]): boolean =>
  tests.some(test => test.status === ECandidateTestStatus.PASSED);

/** Which review items a drawer tab shows. */
export const matchesAnswerFilter = (
  item: IJobApplicationTestReviewItem,
  filter: EJobApplicationAnswerFilter
): boolean => {
  switch (filter) {
    case EJobApplicationAnswerFilter.CORRECT:
      return item.isCorrect;
    case EJobApplicationAnswerFilter.SKIPPED:
      return item.isSkipped;
    case EJobApplicationAnswerFilter.WRONG:
      return !item.isCorrect && !item.isSkipped;
    default:
      return true;
  }
};

export const testStatusLabel = (status: string | null): string =>
  status && status in JOB_APPLICATION_TEST_STATUS_LABELS
    ? JOB_APPLICATION_TEST_STATUS_LABELS[status as ECandidateTestStatus]
    : JOB_APPLICATION_TEST_MESSAGES.LIST_NO_TEST;

/** The send-test request, or why it cannot be sent. */
export const toSendTestRequest = (
  form: IJobApplicationSendTestFormDto,
  bankSize: number
): { request: IJobApplicationSendTestRequestDto } | { problem: string } => {
  const { questionCount, marksPerQuestion, passMarks, durationMinutes } = form;
  if (
    questionCount === null ||
    marksPerQuestion === null ||
    passMarks === null ||
    durationMinutes === null
  ) {
    return { problem: JOB_APPLICATION_TEST_MESSAGES.FILL_ALL };
  }
  if (questionCount > bankSize) {
    return {
      problem: JOB_APPLICATION_TEST_MESSAGES.NOT_ENOUGH_QUESTIONS(
        questionCount,
        bankSize
      ),
    };
  }
  const totalMarks = questionCount * marksPerQuestion;
  if (passMarks > totalMarks) {
    return {
      problem: JOB_APPLICATION_TEST_MESSAGES.PASS_MARKS_TOO_HIGH(
        passMarks,
        totalMarks
      ),
    };
  }
  return {
    request: { questionCount, marksPerQuestion, passMarks, durationMinutes },
  };
};

/**
 * How many single- and multiple-answer questions a test of this size gets; the same rule the
 * API uses: about 75% single when the bank has both, the other kind filling any shortfall.
 */
export const splitTestQuestions = (
  total: number,
  bank: IJobApplicationBankSizeResponseDto
): { single: number; multiple: number } => {
  const { singleCount, multipleCount } = bank;
  const singleTarget =
    singleCount && multipleCount
      ? Math.round(total * JOB_APPLICATION_TEST_SINGLE_SHARE)
      : singleCount
        ? total
        : 0;
  const multiple = Math.min(
    total - Math.min(singleTarget, singleCount),
    multipleCount
  );
  return { single: Math.min(total - multiple, singleCount), multiple };
};

/** The live summary under the send-test form; null until the numbers make a test. */
export const toSendTestSummary = (
  values: Partial<IJobApplicationSendTestFormDto>,
  bank: IJobApplicationBankSizeResponseDto
): IJobApplicationSendTestSummary | null => {
  const { questionCount, marksPerQuestion, passMarks, durationMinutes } =
    values;
  if (!questionCount || !marksPerQuestion) {
    return null;
  }
  const totalMarks = questionCount * marksPerQuestion;
  return {
    totalMarks,
    passPercent: Math.round(((passMarks ?? 0) / totalMarks) * 100),
    durationMinutes: durationMinutes ?? 0,
    ...splitTestQuestions(
      Math.min(questionCount, bank.activeQuestionCount),
      bank
    ),
  };
};
