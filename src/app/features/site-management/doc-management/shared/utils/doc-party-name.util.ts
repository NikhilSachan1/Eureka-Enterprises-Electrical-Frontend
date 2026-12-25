import type { TDocParty } from '../types/doc-workspace-context.interface';

function asText(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

/** "Name (City, State)", or just the name when the party has no location. */
export function formatDocParty(party: TDocParty): string | null {
  const name = asText(party?.name);
  if (!name) {
    return null;
  }
  const location = [asText(party?.city), asText(party?.state)]
    .filter((part): part is string => Boolean(part))
    .join(', ');
  return location ? `${name} (${location})` : name;
}

/** Contractor and vendor of a document, each with its city and state, joined by " · ". */
export function formatDocParties(...parties: TDocParty[]): string {
  return parties
    .map(formatDocParty)
    .filter((name): name is string => Boolean(name))
    .join(' · ');
}
