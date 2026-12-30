/** Dropdowns of the workspace menu bar: each side's documents, and the site views. */
export const PROJECT_WORKSPACE_MENU_GROUPS = {
  SALES: 'Sales',
  PURCHASE: 'Purchase',
  DAILY_PROGRESS: 'Daily Progress',
  ALLOCATION_HISTORY: 'Allocation history',
} as const;

/** Accent of each dropdown of the workspace menu bar. */
export const PROJECT_WORKSPACE_MENU_COLORS = {
  SALES: '#0d9488',
  PURCHASE: '#ea580c',
  DAILY_PROGRESS: '#2563eb',
  ALLOCATION_HISTORY: '#7c3aed',
} as const;

/** Kept in the workspace filter bar itself: the project every tab follows. */
export const PROJECT_WORKSPACE_INLINE_FILTERS = ['projectName'];
