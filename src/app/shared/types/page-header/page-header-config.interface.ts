import { IButtonConfig } from '@shared/types/button/button.interface';

export interface IPageHeaderConfig {
  title: string;
  subtitle: string;
  showHeaderButton?: boolean;
  headerButtonConfig?: IPageHeaderButtonConfig[];
  showGoBackButton?: boolean;
  showSearch?: boolean;
  searchPlaceholder?: string;
  showHeaderFilter?: boolean;
  /** Defaults to true. Set false on pages where the bell is not wanted (e.g. Preferences). */
  showNotificationBell?: boolean;
  /** Show the app-wide FY picker. Turn on only where the page's data follows the selected FY. */
  showFinancialYear?: boolean;
  /** Leave "All" out of the FY picker, on a page that always shows one year. */
  hideAllFinancialYears?: boolean;
  /**
   * With more than one header button, show one "New" button that opens a list of them instead
   * (e.g. Add PO, Generate PO), so a busy filter row stays short.
   */
  groupHeaderButtons?: boolean;
  /**
   * Only the action buttons, with no padding or margin of its own: for a header placed inside
   * another bar (e.g. at the end of a search & filter toolbar).
   */
  embedded?: boolean;
}

export interface IPageHeaderButtonConfig extends Partial<IButtonConfig> {
  /**
   * Also offer this button in the page table's "no records yet" state (e.g. "Add Asset").
   * Only the first permitted button with this flag is used.
   */
  showInEmptyState?: boolean;
}

/** The page's main action, shown by a data table when it has no records at all. */
export interface IPageEmptyStateAction {
  button: IPageHeaderButtonConfig;
  run: () => void;
}

export interface ISectionHeaderConfig {
  title: string;
  subtitle: string;
  icon: string;
}
