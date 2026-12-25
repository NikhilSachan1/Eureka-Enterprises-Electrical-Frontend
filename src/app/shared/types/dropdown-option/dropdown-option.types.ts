/** Dropdowns whose missing option a user can add from the form (POST /config-settings/options). */
export enum EDropdownOptionKind {
  BANK = 'BANK',
  CITY = 'CITY',
}

/** How a dropdown's "Add …" footer opens its create component. */
export enum EDropdownCreatePresentation {
  /** The full add form in the drawer (company, contractor). */
  DRAWER = 'drawer',
  /** A small dialog over the current page or drawer (bank name, city). */
  DIALOG = 'dialog',
}
