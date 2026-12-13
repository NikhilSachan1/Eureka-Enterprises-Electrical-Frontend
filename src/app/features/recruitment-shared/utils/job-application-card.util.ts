import { toInitials } from '@features/recruitment-shared/utils/recruitment-format.util';
import { EJobApplicationCardNoteTone } from '../types/recruitment-card.enum';
import {
  IJobApplicationCardNote,
  IJobApplicationCardStep,
} from '../types/recruitment-card.interface';

const initialsOf = (name: string | null | undefined): string | null =>
  name?.trim() ? toInitials(name) : null;

/** One timeline step, with the initials of who did it. */
export const toCardStep = (
  step: { label: string; icon: string },
  at: string,
  byName: string | null,
  tone: EJobApplicationCardNoteTone
): IJobApplicationCardStep => ({
  ...step,
  at,
  byName,
  byInitials: initialsOf(byName),
  tone,
});

/** One note, with the initials of who wrote it. */
export const toCardNote = (
  note: Omit<IJobApplicationCardNote, 'byInitials'>
): IJobApplicationCardNote => ({
  ...note,
  byInitials: initialsOf(note.byName),
});
