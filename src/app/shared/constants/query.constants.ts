/** Search box inside a document list tab. Not the workspace filter field `search`. */
export const DOC_TAB_SEARCH_QUERY_KEY = 'tabSearch';

/** Steps picked in the PO tracker. */
export const DOC_TAB_STAGE_QUERY_KEY = 'tabStage';

/**
 * Query key of a document list's own filter (`approvalStatus` → `tabApprovalStatus`), apart
 * from the workspace's filters in the same URL.
 */
export function docTabFilterQueryKey(fieldName: string): string {
  return `tab${fieldName.charAt(0).toUpperCase()}${fieldName.slice(1)}`;
}

/** A tab's own search or filter, dropped when another tab opens. Not the plain `tab` index. */
export function isDocTabQueryKey(key: string): boolean {
  return /^tab[A-Z]/.test(key);
}
