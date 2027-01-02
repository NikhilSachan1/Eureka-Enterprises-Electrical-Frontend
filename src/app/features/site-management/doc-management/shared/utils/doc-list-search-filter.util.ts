import { IInputFieldsConfig } from '@shared/types';
import { DOC_LIST_SEARCH_FIELD } from '../config/doc-list-search-filter.config';

/** The search box text of a submitted list filter, trimmed ('' when empty). */
export function readDocListSearch(values: Record<string, unknown>): string {
  const value = values[DOC_LIST_SEARCH_FIELD];
  return typeof value === 'string' ? value.trim() : '';
}

/** One picked value of a submitted list filter, or undefined when empty or not `allowed`. */
export function readDocListFilter(
  values: Record<string, unknown>,
  fieldName: string,
  allowed?: readonly string[]
): string | undefined {
  const value = values[fieldName];
  if (value === null || value === undefined || value === '') {
    return undefined;
  }
  const text = String(value);
  return !allowed || allowed.includes(text) ? text : undefined;
}

/** The picked values of a multi-select in a submitted list filter. */
export function readDocListFilterValues(
  values: Record<string, unknown>,
  fieldName: string
): string[] {
  const value = values[fieldName];
  return Array.isArray(value) ? value.map(String) : [];
}

/** Values of a select field's fixed options, to check a picked value. */
export function selectOptionValues(config: IInputFieldsConfig): string[] {
  const options = (
    config as { selectConfig?: { optionsDropdown?: { value: unknown }[] } }
  ).selectConfig?.optionsDropdown;
  return (options ?? []).map(option => String(option.value));
}
