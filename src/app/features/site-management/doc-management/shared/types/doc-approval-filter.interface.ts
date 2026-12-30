import type { Signal } from '@angular/core';
import type { IInputFieldsConfig, IMetricFilterTarget } from '@shared/types';

/**
 * A document list's own approval status filter: the field in its header, the API param, and
 * the target of the list's approval metric tiles (Approved / Pending / Rejected).
 */
export interface IDocApprovalFilter {
  readonly fieldConfig: IInputFieldsConfig;
  /** Approval statuses picked, as option values. */
  readonly selected: Signal<string[]>;
  /** Header field change: keeps the values and reloads the list. */
  onChange(value: unknown): void;
  /** `{ approvalStatus }` for the list request, or nothing when no status is picked. */
  params(): { approvalStatus?: string[] };
  readonly metricTarget: IMetricFilterTarget;
}
