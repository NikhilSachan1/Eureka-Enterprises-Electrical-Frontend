import { EJobApplicationCardNoteTone } from '../types/recruitment-card.enum';
import { IJobApplicationCardNoteToneStyle } from '../types/recruitment-card.interface';

/** Colours of a note and a timeline step by tone. */
export const JOB_APPLICATION_CARD_NOTE_TONE: Record<
  EJobApplicationCardNoteTone,
  IJobApplicationCardNoteToneStyle
> = {
  [EJobApplicationCardNoteTone.NEUTRAL]: {
    box: 'bg-surface-50',
    chip: 'bg-surface-100 text-content-secondary',
    icon: 'pi pi-comment',
    iconBox: 'bg-surface-200 text-content-secondary',
  },
  [EJobApplicationCardNoteTone.INFO]: {
    box: 'bg-sky-50',
    chip: 'bg-sky-100 text-sky-800',
    icon: 'pi pi-info-circle',
    iconBox: 'bg-sky-500 text-white',
  },
  [EJobApplicationCardNoteTone.SUCCESS]: {
    box: 'bg-green-50',
    chip: 'bg-green-100 text-green-800',
    icon: 'pi pi-check-circle',
    iconBox: 'bg-green-600 text-white',
  },
  [EJobApplicationCardNoteTone.WARNING]: {
    box: 'bg-amber-50',
    chip: 'bg-amber-100 text-amber-800',
    icon: 'pi pi-exclamation-circle',
    iconBox: 'bg-amber-500 text-white',
  },
  [EJobApplicationCardNoteTone.DANGER]: {
    box: 'bg-red-50',
    chip: 'bg-red-100 text-red-700',
    icon: 'pi pi-times-circle',
    iconBox: 'bg-red-600 text-white',
  },
  [EJobApplicationCardNoteTone.INTERNAL]: {
    box: 'bg-violet-50',
    chip: 'bg-violet-100 text-violet-800',
    icon: 'pi pi-lock',
    iconBox: 'bg-violet-600 text-white',
  },
};

/** Section headings inside a test, interview or offer card. */
export const JOB_APPLICATION_CARD_TEXT = {
  TIMELINE: 'Timeline',
  DISCUSSION: 'Notes & discussion',
} as const;

/** Value colours for a score against the pass marks. */
export const JOB_APPLICATION_CARD_VALUE_CLASS = {
  GOOD: 'text-green-700',
  BAD: 'text-red-600',
} as const;
