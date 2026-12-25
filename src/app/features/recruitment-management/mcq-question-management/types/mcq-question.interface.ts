import { EMcqLevel } from '@features/recruitment-shared/types/candidate-test.enum';
import { IMcqQuestionGetBaseResponseDto } from './mcq-question.dto';

/** The API body for add and edit. */
export interface IMcqQuestionPayload {
  question: string;
  options: string[];
  /** One or more, sorted. */
  correctIndexes: number[];
  /** Why the answer is correct; null clears it. */
  explanation: string | null;
  level: EMcqLevel;
}

/** A row in the question bank table. */
export interface IMcqQuestion {
  id: string;
  question: string;
  /** The correct options (one or more), each shown as a letter badge and its text. */
  answers: IMcqQuestionAnswer[];
  /** "Basic", "Intermediate" or "Advanced". */
  level: string;
  /** Badge colours for the level. */
  levelClass: string;
  status: string;
  originalRawData: IMcqQuestionGetBaseResponseDto;
}

/** A correct option in the question bank table. */
export interface IMcqQuestionAnswer {
  letter: string;
  text: string;
}

/** An option in the question detail drawer. */
export interface IMcqQuestionOptionView {
  letter: string;
  text: string;
  isCorrect: boolean;
}

/** One problem in an import file. */
export interface IMcqImportError {
  row: number;
  message: string;
}
