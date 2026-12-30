import { inject, signal } from '@angular/core';
import { CONFIGURATION_KEYS, MODULE_NAMES } from '@shared/constants';
import { AppConfigurationService } from '@shared/services';
import { IOptionDropdown, TMetricFilter } from '@shared/types';
import { DOC_APPROVAL_FILTER_FIELD_CONFIG } from '../config/doc-approval-filter.config';
import { IDocApprovalFilter } from '../types/doc-approval-filter.interface';

const APPROVAL_FIELD = 'approvalStatus';

/** Comparable option text: lower case, letters and digits only ("Pending Approval" → "pendingapproval"). */
function optionToken(value: unknown): string {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/**
 * The approval status filter of one document list, kept by the list itself: it starts empty
 * whenever the list opens, so it never follows the user into another tab. Call from an injection
 * context (a field initializer); `reload` loads the list again.
 */
export function createDocApprovalFilter(
  reload: () => void
): IDocApprovalFilter {
  const options = inject(AppConfigurationService).getDropdown(
    MODULE_NAMES.FINANCIAL,
    CONFIGURATION_KEYS.PROJECT.PROJECT_DOCUMENT_APPROVAL_STATUSES
  );
  const selected = signal<string[]>([]);

  const set = (values: string[]): void => {
    selected.set(values);
    reload();
  };

  /** A metric's status (or its spellings) as option values; null clears the filter. */
  const resolve = (token: TMetricFilter[string]): string[] => {
    if (token === null || token === undefined) {
      return [];
    }
    const candidates = typeof token === 'string' ? [token] : [...token];
    const list: IOptionDropdown[] = options() ?? [];
    for (const candidate of candidates) {
      const wanted = optionToken(candidate);
      const match =
        list.find(option => optionToken(option.value) === wanted) ??
        list.find(option => optionToken(option.label) === wanted);
      if (match) {
        return [String(match.value)];
      }
    }
    return candidates.slice(0, 1);
  };

  const isActive = (filter: TMetricFilter): boolean => {
    const wanted = resolve(filter[APPROVAL_FIELD]);
    const current = selected();
    return (
      wanted.length === current.length &&
      wanted.every(value => current.includes(value))
    );
  };

  return {
    fieldConfig: DOC_APPROVAL_FILTER_FIELD_CONFIG,
    selected: selected.asReadonly(),
    onChange(value: unknown): void {
      set(Array.isArray(value) ? value.map(String) : []);
    },
    params(): { approvalStatus?: string[] } {
      const values = selected();
      return values.length ? { approvalStatus: values } : {};
    },
    metricTarget: {
      canApplyMetricFilter: (filter): boolean => APPROVAL_FIELD in filter,
      isMetricFilterActive: (filter): boolean => {
        // Read the options too, so the tiles re-check once they load.
        options();
        return APPROVAL_FIELD in filter && isActive(filter);
      },
      applyMetricFilter: (filter): void => {
        if (!(APPROVAL_FIELD in filter)) {
          return;
        }
        const wanted = resolve(filter[APPROVAL_FIELD]);
        // Clicking the tile already applied takes its filter off again.
        set(wanted.length && isActive(filter) ? [] : wanted);
      },
    },
  };
}
