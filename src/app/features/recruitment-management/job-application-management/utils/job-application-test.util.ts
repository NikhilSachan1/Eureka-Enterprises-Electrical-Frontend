import { toActionByLine } from '@features/recruitment-shared/utils/recruitment-format.util';
import {
  ECandidateAutoSubmitReason,
  ECandidateTestStatus,
  EMcqLevel,
} from '@features/recruitment-shared/types/candidate-test.enum';
import {
  JOB_APPLICATION_CANCELLABLE_TEST_STATUSES,
  JOB_APPLICATION_OPEN_TEST_STATUSES,
  JOB_APPLICATION_SCORED_TEST_STATUSES,
  JOB_APPLICATION_TEST_MESSAGES,
  JOB_APPLICATION_TEST_OPTION_LETTERS,
  JOB_APPLICATION_TEST_SINGLE_SHARE,
  JOB_APPLICATION_TEST_STATUS_LABELS,
} from '../constants/job-application-test.constants';
import { MCQ_LEVEL_BADGE_CLASS } from '@features/recruitment-shared/constants/mcq-level.constants';
import {
  formatMcqLevels,
  mcqLevelLabel,
} from '@features/recruitment-shared/utils/mcq-level.util';
import {
  IJobApplicationBankCountDto,
  IJobApplicationBankSizeResponseDto,
  IJobApplicationSendTestFormDto,
  IJobApplicationSendTestRequestDto,
  IJobApplicationTestDto,
  IJobApplicationTestReviewDto,
} from '../types/job-application-test.dto';
import { EJobApplicationAnswerFilter } from '../types/job-application.enum';
import {
  EJobApplicationStageTone,
  ERecruitmentViewer,
} from '@features/recruitment-shared/types/recruitment-card.enum';
import { RECRUITMENT_CARD_VIEWER_TEXT } from '@features/recruitment-shared/constants/recruitment-card.constants';
import { JOB_APPLICATION_TEST_STAGE } from '../constants/job-application-stage.constants';
import { toTestCardBody } from '@features/recruitment-shared/utils/test-card.util';
import { IRecruitmentTestFacts } from '@features/recruitment-shared/types/recruitment-card.interface';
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
  levelLabel: item.level ? mcqLevelLabel(item.level) : null,
  levelClass: item.level ? MCQ_LEVEL_BADGE_CLASS[item.level] : null,
  explanation: item.explanation?.trim() ? item.explanation.trim() : null,
});

/** Passed or failed as first decided: a later correction must not relabel the note written then. */
const firstDecision = (test: IJobApplicationTestDto): ECandidateTestStatus =>
  test.resultChanges[0]?.from ?? test.status;

const resultWord = (status: ECandidateTestStatus): string =>
  status === ECandidateTestStatus.PASSED
    ? RECRUITMENT_CARD_VIEWER_TEXT[ERecruitmentViewer.HR].passedWord
    : RECRUITMENT_CARD_VIEWER_TEXT[ERecruitmentViewer.HR].failedWord;

/** HR's test, as the shared card reads it. */
const toTestFacts = (test: IJobApplicationTestDto): IRecruitmentTestFacts => ({
  status: test.status,
  questionCount: test.questionCount,
  marksPerQuestion: test.marksPerQuestion,
  totalMarks: test.totalMarks,
  passMarks: test.passMarks,
  durationMinutes: test.durationMinutes,
  levelsLabel: formatMcqLevels(test.levels),
  score: test.score,
  correctCount: test.correctCount,
  answeredCount: test.answeredCount,
  sent: { at: test.sentAt, byName: test.sentByName },
  startedAt: test.startedAt,
  submittedAt: test.submittedAt,
  isAutoSubmitted: test.isAutoSubmitted,
  autoSubmitReason: test.autoSubmitReason,
  tabSwitchCount: test.tabSwitchCount,
  tabSwitchLimit: null,
  decision: test.cancelledAt
    ? {
        status: ECandidateTestStatus.CANCELLED,
        at: test.cancelledAt,
        byName: test.decidedByName,
        note: test.note,
      }
    : test.decidedAt
      ? {
          status: firstDecision(test),
          at: test.decidedAt,
          byName: test.decidedByName,
          note: test.note,
        }
      : null,
  resultChanges: test.resultChanges,
});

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
    ...toTestCardBody(toTestFacts(test), {
      viewer: ERecruitmentViewer.HR,
      candidateName,
    }),
    status: test.status,
    statusLabel: JOB_APPLICATION_TEST_STAGE[test.status].label,
    statusTone: JOB_APPLICATION_TEST_STAGE[test.status].tone,
    setupLabel: `${test.questionCount} questions · ${test.marksPerQuestion} mark${test.marksPerQuestion === 1 ? '' : 's'} each · ${test.durationMinutes} min${test.levels?.length ? ` · ${formatMcqLevels(test.levels)}` : ''}`,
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

/** Active questions at the chosen levels; nothing chosen counts nothing. */
export const toLevelBankCount = (
  bank: IJobApplicationBankSizeResponseDto,
  levels: EMcqLevel[] | null | undefined
): IJobApplicationBankCountDto => {
  const picked = bank.levels.filter(item => levels?.includes(item.level));
  const singleCount = picked.reduce((sum, item) => sum + item.singleCount, 0);
  const multipleCount = picked.reduce(
    (sum, item) => sum + item.multipleCount,
    0
  );
  return {
    activeQuestionCount: singleCount + multipleCount,
    singleCount,
    multipleCount,
  };
};

/** The send-test request, or why it cannot be sent. */
export const toSendTestRequest = (
  form: IJobApplicationSendTestFormDto,
  bankSize: number
): { request: IJobApplicationSendTestRequestDto } | { problem: string } => {
  const {
    levels,
    questionCount,
    marksPerQuestion,
    passMarks,
    durationMinutes,
  } = form;
  if (!levels?.length) {
    return { problem: JOB_APPLICATION_TEST_MESSAGES.PICK_LEVEL };
  }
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
    request: {
      questionCount,
      levels,
      marksPerQuestion,
      passMarks,
      durationMinutes,
    },
  };
};

/**
 * How many single- and multiple-answer questions a test of this size gets; the same rule the
 * API uses: about 75% single when the bank has both, the other kind filling any shortfall.
 */
export const splitTestQuestions = (
  total: number,
  bank: IJobApplicationBankCountDto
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

/** The live summary under the send-test form; null until a level is chosen and the numbers make a test. */
export const toSendTestSummary = (
  values: Partial<IJobApplicationSendTestFormDto>,
  bank: IJobApplicationBankCountDto
): IJobApplicationSendTestSummary | null => {
  const {
    levels,
    questionCount,
    marksPerQuestion,
    passMarks,
    durationMinutes,
  } = values;
  if (!levels?.length || !questionCount || !marksPerQuestion) {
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
