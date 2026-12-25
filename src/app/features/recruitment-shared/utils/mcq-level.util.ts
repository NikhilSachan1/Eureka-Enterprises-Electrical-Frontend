import { MCQ_LEVEL_LABELS, MCQ_LEVELS } from '../constants/mcq-level.constants';
import { EMcqLevel } from '../types/candidate-test.enum';

export const mcqLevelLabel = (level: EMcqLevel): string =>
  MCQ_LEVEL_LABELS[level];

/** "Basic, Intermediate", easiest first; null when there are none. */
export const formatMcqLevels = (
  levels: EMcqLevel[] | null | undefined
): string | null =>
  levels?.length
    ? MCQ_LEVELS.filter(level => levels.includes(level))
        .map(mcqLevelLabel)
        .join(', ')
    : null;
