import type * as z from 'zod';
import type { McqQuestionUpsertShapeSchema } from '../schemas/mcq-question.schema';
import {
  MCQ_CSV_COLUMNS,
  MCQ_CSV_TEMPLATE_ROWS,
  MCQ_OPTION_LETTERS,
  MCQ_QUESTION_ACTIVE_LABELS,
  MCQ_QUESTION_DETAIL_TEMPLATES,
  MCQ_QUESTION_MESSAGES,
} from '../constants/mcq-question.constants';
import {
  IMcqQuestionGetBaseResponseDto,
  IMcqQuestionUpsertFormDto,
} from '../types/mcq-question.dto';
import { EMcqOptionLetter } from '../types/mcq-question.enum';
import {
  IMcqQuestion,
  IMcqQuestionAnswer,
  IMcqQuestionOptionView,
  IMcqQuestionPayload,
} from '../types/mcq-question.interface';
import { APP_CONFIG } from '@core/config';
import { MCQ_LEVEL_BADGE_CLASS } from '@features/recruitment-shared/constants/mcq-level.constants';
import { mcqLevelLabel } from '@features/recruitment-shared/utils/mcq-level.util';
import {
  EDataType,
  IDataViewDetails,
  IDataViewDetailsWithEntity,
} from '@shared/types';

type IMcqQuestionShape = z.output<typeof McqQuestionUpsertShapeSchema>;

const filledOptions = (data: {
  optionA: string;
  optionB: string;
  optionC?: string | null;
  optionD?: string | null;
}): string[] =>
  [data.optionA, data.optionB, data.optionC ?? '', data.optionD ?? '']
    .map(option => option.trim())
    .filter(Boolean);

const toIndexes = (letters: EMcqOptionLetter[]): number[] =>
  [...new Set(letters.map(letter => MCQ_OPTION_LETTERS.indexOf(letter)))]
    .filter(index => index >= 0)
    .sort((a, b) => a - b);

/** "A. Volt", "C. Ohm" for the correct options. */
const toAnswers = (
  record: IMcqQuestionGetBaseResponseDto
): IMcqQuestionAnswer[] =>
  record.correctIndexes.map(index => ({
    letter: MCQ_OPTION_LETTERS[index] ?? '',
    text: record.options[index] ?? '',
  }));

/** Form → API body: the filled options in order, and the indexes of the right ones. */
export const toMcqQuestionPayload = (
  data: IMcqQuestionShape
): IMcqQuestionPayload => ({
  question: data.question,
  options: filledOptions(data),
  correctIndexes: toIndexes(data.correctOptions),
  explanation: data.explanation?.trim() ? data.explanation.trim() : null,
  level: data.level,
});

/** What the form's own validators cannot see: rules across the option boxes. */
export const findMcqQuestionFormProblem = (
  data: IMcqQuestionUpsertFormDto
): string | null => {
  const hasC = !!data.optionC?.trim();
  const hasD = !!data.optionD?.trim();
  if (hasD && !hasC) {
    return MCQ_QUESTION_MESSAGES.FORM_PROBLEM.OPTION_GAP;
  }
  const options = filledOptions(data);
  if (
    toIndexes(data.correctOptions ?? []).some(index => index >= options.length)
  ) {
    return MCQ_QUESTION_MESSAGES.FORM_PROBLEM.CORRECT_EMPTY;
  }
  const unique = new Set(options.map(option => option.toLowerCase()));
  return unique.size === options.length
    ? null
    : MCQ_QUESTION_MESSAGES.FORM_PROBLEM.DUPLICATE_OPTIONS;
};

export const toMcqQuestionFormValues = (
  record: IMcqQuestionGetBaseResponseDto
): IMcqQuestionUpsertFormDto => ({
  question: record.question,
  optionA: record.options[0] ?? '',
  optionB: record.options[1] ?? '',
  optionC: record.options[2] ?? null,
  optionD: record.options[3] ?? null,
  correctOptions: record.correctIndexes
    .map(index => MCQ_OPTION_LETTERS[index])
    .filter((letter): letter is EMcqOptionLetter => !!letter),
  explanation: record.explanation ?? null,
  level: record.level,
});

export const toMcqQuestionRow = (
  record: IMcqQuestionGetBaseResponseDto
): IMcqQuestion => ({
  id: record.id,
  question: record.question,
  answers: toAnswers(record),
  level: mcqLevelLabel(record.level),
  levelClass: MCQ_LEVEL_BADGE_CLASS[record.level],
  status: record.isActive
    ? MCQ_QUESTION_ACTIVE_LABELS.ACTIVE
    : MCQ_QUESTION_ACTIVE_LABELS.INACTIVE,
  originalRawData: record,
});

/** "B. Ampere" or "A. Volt, C. Ohm". */
export const formatMcqAnswers = (answers: IMcqQuestionAnswer[]): string =>
  answers.map(({ letter, text }) => `${letter}. ${text}`).join(', ');

/** The detail drawer: the question, every option with the right one marked, and who added it. */
export const toMcqQuestionDetails = (
  record: IMcqQuestionGetBaseResponseDto
): IDataViewDetailsWithEntity => {
  const options: IMcqQuestionOptionView[] = record.options.map(
    (text, index) => ({
      letter: MCQ_OPTION_LETTERS[index] ?? '',
      text,
      isCorrect: record.correctIndexes.includes(index),
    })
  );
  const entryData: IDataViewDetails['entryData'] = [
    {
      label: 'Question',
      value: record.question,
      customTemplateKey: MCQ_QUESTION_DETAIL_TEMPLATES.QUESTION,
      detailTemplateFullRow: true,
    },
    {
      label: 'Options',
      value: options,
      customTemplateKey: MCQ_QUESTION_DETAIL_TEMPLATES.OPTIONS,
      detailTemplateFullRow: true,
    },
    {
      label:
        record.correctIndexes.length > 1 ? 'Correct Answers' : 'Correct Answer',
      value: formatMcqAnswers(toAnswers(record)),
      detailTemplateFullRow: record.correctIndexes.length > 1,
    },
    {
      label: 'Level',
      value: mcqLevelLabel(record.level),
    },
    {
      label: 'Why This Is Correct',
      value: record.explanation?.trim()
        ? record.explanation.trim()
        : MCQ_QUESTION_MESSAGES.NO_EXPLANATION,
      customTemplateKey: MCQ_QUESTION_DETAIL_TEMPLATES.QUESTION,
      detailTemplateFullRow: true,
    },
    {
      label: 'Added On',
      value: record.createdAt,
      type: EDataType.DATE,
      format: APP_CONFIG.DATE_FORMATS.DEFAULT_WITH_TIME,
    },
  ];
  return {
    details: [
      {
        status: {
          approvalStatus: record.isActive
            ? MCQ_QUESTION_ACTIVE_LABELS.ACTIVE
            : MCQ_QUESTION_ACTIVE_LABELS.INACTIVE,
        },
        entryData,
      },
    ],
  };
};

/** Excel reads a CSV as UTF-8 only when it starts with this mark. */
const UTF8_BOM = String.fromCharCode(0xfeff);

const toCsvCell = (value: string): string =>
  /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

/** The template HR downloads, with a BOM so Excel reads it as UTF-8. */
export const buildMcqCsvTemplate = (): string =>
  `${UTF8_BOM}${[[...MCQ_CSV_COLUMNS], ...MCQ_CSV_TEMPLATE_ROWS]
    .map(row => row.map(toCsvCell).join(','))
    .join('\r\n')}\r\n`;
