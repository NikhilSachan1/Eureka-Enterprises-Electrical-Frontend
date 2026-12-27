import type { Params } from '@angular/router';
import {
  DOC_TAB_SEARCH_QUERY_KEY,
  ROUTE_BASE_PATHS,
  ROUTES,
} from '@shared/constants';
import {
  EDocReferenceHierarchyKind,
  type IDocReferenceHierarchyNode,
} from '../types/doc-reference.interface';
import type { IDocReferenceLink } from '../types/doc-reference-link.interface';
import { DOC_REFERENCE_NO_JMC } from './doc-reference-hierarchy.builder';

const { WORKSPACE_DOC } = ROUTES.SITE.PROJECT;

/**
 * The workspace tab of each document kind that has a number to search. Book payments and bank
 * transfers show a date, not a number, so they are not links.
 */
const DOC_REFERENCE_TAB: Partial<Record<EDocReferenceHierarchyKind, string>> = {
  [EDocReferenceHierarchyKind.Po]: WORKSPACE_DOC.PO,
  [EDocReferenceHierarchyKind.Jmc]: WORKSPACE_DOC.JMC,
  [EDocReferenceHierarchyKind.Report]: WORKSPACE_DOC.REPORT,
  [EDocReferenceHierarchyKind.Invoice]: WORKSPACE_DOC.INVOICE,
  [EDocReferenceHierarchyKind.Advance]: WORKSPACE_DOC.ADVANCE_PAYMENT,
};

/** Vendor-only tabs: no contractor (sales) page to open. */
const PURCHASE_ONLY_TABS: readonly string[] = [WORKSPACE_DOC.ADVANCE_PAYMENT];

const PROJECT_ID_QUERY_KEY = 'projectId';

/**
 * Where a chain document opens: its tab in the same contractor / vendor workspace, searched for
 * its number (keeping the picked project). Null outside the workspace, for a "No JMC" marker,
 * for a tab the side does not have, or for the list the chain is already shown in.
 */
export function resolveDocReferenceLink(
  node: IDocReferenceHierarchyNode,
  urlSegments: readonly string[],
  queryParams: Params
): IDocReferenceLink | null {
  const docContext = urlSegments.find(
    segment =>
      segment === ROUTES.SITE.PROJECT.CONTRACTOR_DOC ||
      segment === ROUTES.SITE.PROJECT.VENDOR_DOC
  );
  const value = node.value.trim();
  if (!docContext || !value || value === DOC_REFERENCE_NO_JMC) {
    return null;
  }

  const tab = DOC_REFERENCE_TAB[node.kind];
  const currentTab = urlSegments[urlSegments.indexOf(docContext) + 1];
  const isSales = docContext === ROUTES.SITE.PROJECT.CONTRACTOR_DOC;
  if (
    !tab ||
    tab === currentTab ||
    (isSales && PURCHASE_ONLY_TABS.includes(tab))
  ) {
    return null;
  }

  const projectId = queryParams[PROJECT_ID_QUERY_KEY] as string | undefined;
  return {
    commands: [
      '/',
      ROUTE_BASE_PATHS.SITE.BASE,
      ROUTE_BASE_PATHS.SITE.PROJECT,
      ROUTES.SITE.PROJECT.WORKSPACE,
      docContext,
      tab,
    ],
    queryParams: {
      ...(projectId ? { [PROJECT_ID_QUERY_KEY]: projectId } : {}),
      [DOC_TAB_SEARCH_QUERY_KEY]: value,
    },
  };
}
