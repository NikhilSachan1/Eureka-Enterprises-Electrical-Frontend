export enum ETabMode {
  ROUTER_OUTLET = 'router-outlet',
  CONTENT = 'content',
}

export enum ETabLayout {
  HORIZONTAL = 'horizontal',
  VERTICAL = 'vertical',
  /**
   * One bar across the top: tabs without a `group` are links, each group is a dropdown of its
   * tabs. Keeps every tab one click away without taking width from the page.
   */
  MENU = 'menu',
}

export enum ETabTier {
  PRIMARY = 'primary',
  SECONDARY = 'secondary',
}
