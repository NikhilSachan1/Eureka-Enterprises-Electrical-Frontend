import {
  ETimelineAlign,
  ETimelineLayout,
  ETimelineVariant,
} from './timeline.types';

export interface ITimelineConfig {
  value: unknown[];
  layout: ETimelineLayout;
  align: ETimelineAlign;
  /** Default when left out. */
  variant?: ETimelineVariant;
}
