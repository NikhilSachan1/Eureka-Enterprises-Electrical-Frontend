import { IOptionDropdown } from '@shared/types';
import { EMcqLevel } from '../types/candidate-test.enum';

/** Easiest first. */
export const MCQ_LEVELS: EMcqLevel[] = [
  EMcqLevel.BASIC,
  EMcqLevel.INTERMEDIATE,
  EMcqLevel.ADVANCED,
];

export const MCQ_LEVEL_LABELS: Record<EMcqLevel, string> = {
  [EMcqLevel.BASIC]: 'Basic',
  [EMcqLevel.INTERMEDIATE]: 'Intermediate',
  [EMcqLevel.ADVANCED]: 'Advanced',
};

export const MCQ_LEVEL_DROPDOWN_DATA: IOptionDropdown[] = MCQ_LEVELS.map(
  level => ({ label: MCQ_LEVEL_LABELS[level], value: level })
);

/** Badge colours, easiest to hardest. */
export const MCQ_LEVEL_BADGE_CLASS: Record<EMcqLevel, string> = {
  [EMcqLevel.BASIC]: 'bg-green-50 text-green-700 ring-green-200',
  [EMcqLevel.INTERMEDIATE]: 'bg-amber-50 text-amber-700 ring-amber-200',
  [EMcqLevel.ADVANCED]: 'bg-red-50 text-red-700 ring-red-200',
};
