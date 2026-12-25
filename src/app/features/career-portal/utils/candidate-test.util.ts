import {
  CAREER_TEST_MESSAGES,
  CAREER_TEST_OPTION_LETTERS,
  CAREER_TEST_STATUS_META,
} from '../constants/career-test.constants';
import {
  ICandidateTestReviewDto,
  ICandidateTestSummaryDto,
  ICandidateTestViewDto,
} from '../types/candidate-test.dto';
import {
  ECandidateAutoSubmitReason,
  ECareerTestReviewFilter,
} from '@features/recruitment-shared/types/candidate-test.enum';
import {
  ICareerActionNote,
  ICareerAutoSubmitNotice,
  ICareerTestQuestionView,
  ICareerTestReviewItem,
} from '../types/candidate.interface';
import {
  toActionByLine,
  formatCareerDateTime,
} from '@features/recruitment-shared/utils/recruitment-format.util';

const SECONDS_PER_MINUTE = 60;

/** The pass, fail or cancel note, with who took the action and when. */
export const toTestActionNote = (
  test: ICandidateTestSummaryDto
): ICareerActionNote | null =>
  test.actionNote
    ? {
        note: test.actionNote.note,
        byLine: toActionByLine(
          CAREER_TEST_STATUS_META[test.status].label,
          test.actionNote.byName,
          test.actionNote.at
        ),
      }
    : null;

/** Why and when the test was submitted for the candidate; null when they submitted it. */
export const toAutoSubmitNotice = (test: {
  isAutoSubmitted?: boolean;
  autoSubmitReason?: ECandidateAutoSubmitReason | null;
  submittedAt?: string | null;
  tabSwitchCount?: number;
  tabSwitchLimit?: number;
}): ICareerAutoSubmitNotice | null => {
  if (!test.isAutoSubmitted) {
    return null;
  }
  const text = CAREER_TEST_MESSAGES.AUTO_SUBMIT;
  const count = test.tabSwitchCount ?? 0;
  return {
    title: text.TITLE,
    reason:
      test.autoSubmitReason === ECandidateAutoSubmitReason.TAB_SWITCH
        ? text.TAB_SWITCH(count, test.tabSwitchLimit ?? count)
        : text.TIME_UP,
    at: test.submittedAt ? text.AT(formatCareerDateTime(test.submittedAt)) : '',
    note: text.NOTE,
  };
};

export const toTestQuestionViews = (
  test: ICandidateTestViewDto
): ICareerTestQuestionView[] =>
  test.questions.map((question, index) => ({
    id: question.id,
    number: index + 1,
    question: question.question,
    options: question.options.map((text, optionIndex) => ({
      index: optionIndex,
      letter: CAREER_TEST_OPTION_LETTERS[optionIndex] ?? '',
      text,
    })),
    isMultiple: question.isMultiple,
  }));

/** Single answer: the tapped option replaces the choice. Multiple: it is toggled on or off. */
export const toggleTestAnswer = (
  current: number[] | undefined,
  optionIndex: number,
  isMultiple: boolean
): number[] => {
  if (!isMultiple) {
    return [optionIndex];
  }
  const chosen = current ?? [];
  return chosen.includes(optionIndex)
    ? chosen.filter(index => index !== optionIndex)
    : [...chosen, optionIndex].sort((a, b) => a - b);
};

/** mm:ss, or h:mm:ss past an hour. */
export const formatCountdown = (totalSeconds: number): string => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / SECONDS_PER_MINUTE);
  const seconds = safe % SECONDS_PER_MINUTE;
  const pad = (value: number): string => String(value).padStart(2, '0');
  return hours
    ? `${hours}:${pad(minutes)}:${pad(seconds)}`
    : `${pad(minutes)}:${pad(seconds)}`;
};

export const toTestReviewItems = (
  review: ICandidateTestReviewDto[]
): ICareerTestReviewItem[] =>
  review.map((item, index) => ({
    id: item.id,
    number: index + 1,
    question: item.question,
    options: item.options.map((text, optionIndex) => ({
      letter: CAREER_TEST_OPTION_LETTERS[optionIndex] ?? '',
      text,
      isCorrect: item.correctIndexes.includes(optionIndex),
      isChosen: item.chosenIndexes.includes(optionIndex),
    })),
    isCorrect: item.isCorrect,
    isSkipped: item.chosenIndexes.length === 0,
    isMultiple: item.correctIndexes.length > 1,
    explanation: item.explanation?.trim() ? item.explanation.trim() : null,
  }));

export const matchesReviewFilter = (
  item: ICareerTestReviewItem,
  filter: ECareerTestReviewFilter
): boolean => {
  switch (filter) {
    case ECareerTestReviewFilter.CORRECT:
      return item.isCorrect;
    case ECareerTestReviewFilter.WRONG:
      return !item.isCorrect && !item.isSkipped;
    case ECareerTestReviewFilter.SKIPPED:
      return item.isSkipped;
    default:
      return true;
  }
};

/** The note under the score when the test was submitted for the candidate. */
export const autoSubmitMessage = (
  reason: ECandidateAutoSubmitReason | null
): string =>
  reason === ECandidateAutoSubmitReason.TAB_SWITCH
    ? CAREER_TEST_MESSAGES.TAB_SWITCH_SUBMITTED
    : CAREER_TEST_MESSAGES.TIME_UP;
