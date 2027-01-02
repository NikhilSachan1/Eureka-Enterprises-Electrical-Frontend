import { signal } from '@angular/core';
import { DOC_APPROVAL_FILTER_FIELD_CONFIG } from '../config/doc-list-search-filter.config';
import { IDocApprovalFilter } from '../types/doc-approval-filter.interface';
import { readDocListFilterValues } from './doc-list-search-filter.util';

/**
 * The approval status filter of one document list, kept by the list itself: the
 * list's filter bar sets it (and restores it from the URL), and it never follows the user into
 * another tab.
 */
export function createDocApprovalFilter(): IDocApprovalFilter {
  const { fieldName } = DOC_APPROVAL_FILTER_FIELD_CONFIG;
  const selected = signal<string[]>([]);

  return {
    selected: selected.asReadonly(),
    apply(values: Record<string, unknown>): void {
      selected.set(readDocListFilterValues(values, fieldName));
    },
    params(): { approvalStatus?: string[] } {
      const values = selected();
      return values.length ? { approvalStatus: values } : {};
    },
  };
}
