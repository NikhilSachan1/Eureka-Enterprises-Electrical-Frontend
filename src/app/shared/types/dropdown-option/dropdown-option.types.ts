/** Dropdowns whose missing option a user can add from the form (POST /config-settings/options). */
export enum EDropdownOptionKind {
  BANK = 'BANK',
  CITY = 'CITY',
  DESIGNATION = 'DESIGNATION',
  DEGREE = 'DEGREE',
  BRANCH = 'BRANCH',
  PO_UNIT = 'PO_UNIT',
  PROJECT_WORK_TYPE = 'PROJECT_WORK_TYPE',
  PROJECT_TYPE = 'PROJECT_TYPE',
  VEHICLE_SERVICE_TYPE = 'VEHICLE_SERVICE_TYPE',
  ASSET_CATEGORY = 'ASSET_CATEGORY',
}

/** How a dropdown's "Add …" footer opens its create component. */
export enum EDropdownCreatePresentation {
  /** The full add form in the drawer (company, contractor). */
  DRAWER = 'drawer',
  /** A small dialog over the current page or drawer (bank name, city, designation…). */
  DIALOG = 'dialog',
}
