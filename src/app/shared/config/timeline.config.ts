import {
  ETimelineAlign,
  ETimelineLayout,
  ETimelineVariant,
  ITimelineConfig,
} from '@shared/types';

export const DEFAULT_TIMELINE_CONFIG: Partial<ITimelineConfig> = {
  layout: ETimelineLayout.HORIZONTAL,
  align: ETimelineAlign.LEFT,
  value: [],
};

/** A compact timeline of the given items: vertical by default, horizontal for a short row of steps. */
export const buildCompactTimelineConfig = (
  value: unknown[],
  layout: ETimelineLayout = ETimelineLayout.VERTICAL
): ITimelineConfig => ({
  value,
  layout,
  align:
    layout === ETimelineLayout.HORIZONTAL
      ? ETimelineAlign.TOP
      : ETimelineAlign.LEFT,
  variant: ETimelineVariant.COMPACT,
});
