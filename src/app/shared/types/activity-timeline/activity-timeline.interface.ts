import { IBankDetailsCellValue } from '../bank-details/bank-details.interface';

/** Colour of an activity timeline event (marker, card tint, detail icons). */
export type TActivityTimelineTone =
  | 'primary'
  | 'info'
  | 'success'
  | 'paid'
  | 'warning'
  | 'danger'
  | 'neutral'
  | 'updated'
  | 'removed';

export type TActivityTimelineDetailVariant =
  | 'default'
  | 'emphasis'
  | 'note'
  | 'paidFrom'
  | 'attachment';

export interface IActivityTimelineEventDetail {
  icon?: string;
  label: string;
  value?: string;
  bankDetails?: IBankDetailsCellValue | null;
  attachmentKeys?: string[];
  variant?: TActivityTimelineDetailVariant;
}

/** One card of the activity timeline: what happened, who did it and when. */
export interface IActivityTimelineEvent {
  id: string;
  occurredAt: string;
  title: string;
  performedBy: string;
  details: IActivityTimelineEventDetail[];
  icon: string;
  tone: TActivityTimelineTone;
}
