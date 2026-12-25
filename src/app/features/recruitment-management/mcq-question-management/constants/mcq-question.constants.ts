import { IOptionDropdown } from '@shared/types';
import {
  EMcqActiveFilter,
  EMcqAnswerType,
  EMcqOptionLetter,
} from '../types/mcq-question.enum';

/** In the order the options are shown. */
export const MCQ_OPTION_LETTERS: EMcqOptionLetter[] = [
  EMcqOptionLetter.A,
  EMcqOptionLetter.B,
  EMcqOptionLetter.C,
  EMcqOptionLetter.D,
];

export const MCQ_CORRECT_OPTION_DATA: IOptionDropdown[] =
  MCQ_OPTION_LETTERS.map(letter => ({
    label: `Option ${letter}`,
    value: letter,
  }));

export const MCQ_ANSWER_TYPE_FILTER_DATA: IOptionDropdown[] = [
  { label: 'Single answer', value: EMcqAnswerType.SINGLE },
  { label: 'Multiple answers', value: EMcqAnswerType.MULTIPLE },
];

export const MCQ_ACTIVE_FILTER_DATA: IOptionDropdown[] = [
  { label: 'Active', value: EMcqActiveFilter.ACTIVE },
  { label: 'Inactive', value: EMcqActiveFilter.INACTIVE },
];

/** Same limits as the API. */
export const MCQ_QUESTION_LIMITS = {
  QUESTION_MAX_LENGTH: 1000,
  OPTION_MAX_LENGTH: 300,
  EXPLANATION_MAX_LENGTH: 2000,
  /** About 2 MB. */
  IMPORT_MAX_BYTES: 2_000_000,
} as const;

/** CSV header, in order. The last one, explanation, may be left empty or left out. */
export const MCQ_CSV_COLUMNS = [
  'question',
  'option_a',
  'option_b',
  'option_c',
  'option_d',
  'correct_option',
  'explanation',
  'level',
] as const;

/** Rows in the template file HR downloads. */
export const MCQ_CSV_TEMPLATE_ROWS: string[][] = [
  [
    'What is the SI unit of electric current?',
    'Volt',
    'Ampere',
    'Ohm',
    'Watt',
    'B',
    'The ampere is the SI base unit of electric current. Volt is for voltage, ohm for resistance and watt for power.',
    'Basic',
  ],
  [
    'An MCB protects a circuit against which fault?',
    'Overload and short circuit',
    'Low voltage',
    'Earth leakage only',
    '',
    'A',
    'An MCB trips on overload (thermal) and short circuit (magnetic). Earth leakage needs an RCCB.',
    'Intermediate',
  ],
  [
    'Is copper a good conductor of electricity?',
    'Yes',
    'No',
    '',
    '',
    'A',
    '',
    '',
  ],
  [
    'Which of these are good conductors?',
    'Copper',
    'Rubber',
    'Aluminium',
    'Glass',
    'A;C',
    'Copper and aluminium are metals with free electrons; rubber and glass are insulators.',
    'Advanced',
  ],
];

export const MCQ_CSV_TEMPLATE_FILE_NAME = 'mcq-questions-template.csv';

/** Custom cell template keys in the question bank table. */
export const MCQ_QUESTION_TABLE_TEMPLATES = {
  ANSWER: 'mcqCorrectAnswer',
  LEVEL: 'mcqLevel',
} as const;

/** Custom template keys in the question detail drawer. */
export const MCQ_QUESTION_DETAIL_TEMPLATES = {
  QUESTION: 'mcqQuestionText',
  OPTIONS: 'mcqQuestionOptions',
} as const;

export const MCQ_QUESTION_ACTIVE_LABELS = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
} as const;

export const MCQ_QUESTION_MESSAGES = {
  FORM_PROBLEM: {
    OPTION_GAP: 'Fill option C before option D.',
    CORRECT_EMPTY: 'Every correct answer must be an option you filled.',
    DUPLICATE_OPTIONS: 'Two options are the same.',
  },
  LOADING: {
    ADD: { title: 'Adding question', message: 'Saving it to the bank…' },
    EDIT: { title: 'Updating question', message: 'Saving your changes…' },
    LOAD: { title: 'Loading question', message: 'Fetching the question…' },
    DELETE: {
      title: 'Deleting question',
      message: 'Removing it from the bank…',
    },
    IMPORT: { title: 'Importing questions', message: 'Checking every row…' },
    STATUS: { title: 'Changing status', message: 'Updating the question…' },
  },
  ERROR: {
    ADD: 'Failed to add question',
    EDIT: 'Failed to update question',
    LOAD: 'Failed to load question',
    DELETE: 'Failed to delete question.',
    STATUS: 'Failed to change the question status.',
    IMPORT: 'Could not import the file.',
    FILE_TYPE: 'Choose a .csv file.',
    FILE_SIZE: 'The file is larger than 2 MB. Split it into smaller files.',
    FILE_READ: 'Could not read the file.',
  },
  NO_EXPLANATION: 'Not added',
  DELETED_MANY: (count: number) => `${count} questions deleted.`,
  STATUS_HINT: {
    ACTIVATE: 'New tests can pick this question again.',
    DEACTIVATE:
      'New tests will not pick this question. Tests already sent keep it.',
  },
} as const;
