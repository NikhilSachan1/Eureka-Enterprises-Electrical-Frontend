import type { TPartyNameParts } from '@shared/types';

function asText(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

/**
 * "City, State" of a contractor or vendor; the state is left out when it is the same as the city
 * (Delhi), and the result is an empty string when neither is set.
 */
export function formatPartyLocation(city: unknown, state: unknown): string {
  const cityText = asText(city);
  const stateText = asText(state);
  const sameAsCity =
    cityText !== null &&
    stateText !== null &&
    cityText.toLowerCase() === stateText.toLowerCase();
  return [cityText, sameAsCity ? null : stateText]
    .filter((part): part is string => Boolean(part))
    .join(', ');
}

/** Adds "(City, State)" after a contractor / vendor name; the name alone when there is no location. */
export function withPartyLocation(
  name: string | null | undefined,
  city: unknown,
  state: unknown
): string | null {
  const text = asText(name);
  if (!text) {
    return null;
  }
  const location = formatPartyLocation(city, state);
  return location ? `${text} (${location})` : text;
}

/** "Name (City, State)" for a contractor or vendor; the name alone when it has no location. */
export function formatPartyName(party: TPartyNameParts): string | null {
  return withPartyLocation(party?.name, party?.city, party?.state);
}

/** Several parties, each as "Name (City, State)", joined by " · ". */
export function formatPartyNames(...parties: TPartyNameParts[]): string {
  return parties
    .map(formatPartyName)
    .filter((name): name is string => Boolean(name))
    .join(' · ');
}
