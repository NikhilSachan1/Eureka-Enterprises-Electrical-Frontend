export interface ITabItem {
  /**
   * Route of the tab, relative to the tab host. Router-outlet mode also takes a nested path
   * (`contractor-doc/po`): the tab is active when the URL holds those segments in order.
   */
  route: string;
  label: string;
  icon?: string;
  disabled?: boolean;
  tooltip?: string;
  cssClass?: string;
  badge?: string | number;
  visible?: boolean;
  /**
   * Vertical / menu layout: section the tab belongs to. Consecutive tabs with the same group are
   * listed under one heading (vertical) or one dropdown (menu).
   */
  group?: string;
  /** Menu layout: icon of the group's dropdown button (taken from the group's first tab). */
  groupIcon?: string;
  /** Menu layout: accent colour of the group's dropdown (taken from the group's first tab). */
  groupColor?: string;
  /** Menu layout: one line under the tab in its group's dropdown. */
  description?: string;
  /** Menu layout: sub-heading inside the group's dropdown; tabs with the same one sit together. */
  section?: string;
}

export interface ITabChange {
  tab: ITabItem;
  index: number;
}

/** Vertical / menu layout: one heading (or dropdown) and the tabs under it. */
export interface ITabSection {
  key: string;
  label: string | null;
  icon?: string;
  color?: string;
  tabs: ITabItem[];
  /** Menu layout: the tabs under their sub-headings, in order of first appearance. */
  parts: ITabSectionPart[];
}

/** Menu layout: a sub-heading inside a group's dropdown and its tabs. */
export interface ITabSectionPart {
  key: string;
  label: string | null;
  tabs: ITabItem[];
}
