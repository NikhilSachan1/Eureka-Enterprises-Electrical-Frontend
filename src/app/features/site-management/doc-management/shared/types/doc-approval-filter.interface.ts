import type { Signal } from '@angular/core';

/**
 * A document list's own approval status filter: the field in its search & filter bar and the
 * API param. The list's approval metric tiles go through the bar, so they set it too.
 */
export interface IDocApprovalFilter {
  /** Approval statuses picked, as option values. */
  readonly selected: Signal<string[]>;
  /** Takes the statuses from the bar's submitted values (none picked: cleared). */
  apply(values: Record<string, unknown>): void;
  /** `{ approvalStatus }` for the list request, or nothing when no status is picked. */
  params(): { approvalStatus?: string[] };
}
