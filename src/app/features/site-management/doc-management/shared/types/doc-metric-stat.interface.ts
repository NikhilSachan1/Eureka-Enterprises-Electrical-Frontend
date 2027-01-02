import type { TMetricFilter } from '@shared/types';

/** Dot colour of a count: approved / done green, pending amber, rejected red. */
export enum EDocMetricStatTone {
  NEUTRAL = 'neutral',
  SUCCESS = 'success',
  WARNING = 'warning',
  DANGER = 'danger',
  INFO = 'info',
}

/** One count in the workspace metrics panel (total, approved, unlock requests…). */
export interface IDocMetricStat {
  id: string;
  label: string;
  value: number | string;
  tone?: EDocMetricStatTone;
  /** A small figure beside the value, e.g. the amount behind a count. */
  meta?: string;
  /** What the figure means, shown on hover. */
  hint?: string;
  /** List filter the tile applies on click (clicking again clears it). */
  filter?: TMetricFilter;
  /** The tab's headline count (Total). */
  isPrimary?: boolean;
  /**
   * Part of the headline split (approved / pending / rejected, verified / not verified): drawn
   * as a bar under the total. The rest are listed as status rows.
   */
  isSplit?: boolean;
}

/** The counts a document's metrics section may carry (not every document has all of them). */
export type TDocMetricCounts = Partial<
  Record<'approved' | 'pending' | 'rejected' | 'unlockRequests', number>
>;
