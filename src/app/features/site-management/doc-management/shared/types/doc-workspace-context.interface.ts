export interface IDocWorkspaceContextView {
  companyName?: string;
  partyName?: string;
  partyType?: string;
  projectName: string;
  siteLocationSubtitle: string;
}

/** A contractor or vendor as a document API returns it; city and state may be absent. */
export type TDocParty =
  | { name?: string | null; city?: unknown; state?: unknown }
  | null
  | undefined;
