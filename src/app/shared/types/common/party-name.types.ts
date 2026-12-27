/** Any contractor / vendor shape that can be shown as "Name (City, State)". */
export type TPartyNameParts =
  | { name?: string | null; city?: unknown; state?: unknown }
  | null
  | undefined;
