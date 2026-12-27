import { formatPartyName, formatPartyNames } from '@shared/utility';
import type { TDocParty } from '../types/doc-workspace-context.interface';

/** "Name (City, State)", or just the name when the party has no location. */
export function formatDocParty(party: TDocParty): string | null {
  return formatPartyName(party);
}

/** Contractor and vendor of a document, each with its city and state, joined by " · ". */
export function formatDocParties(...parties: TDocParty[]): string {
  return formatPartyNames(...parties);
}
