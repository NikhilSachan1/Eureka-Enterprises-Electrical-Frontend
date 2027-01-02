import { ICONS, ROUTES } from '@shared/constants';
import { ITabItem } from '@shared/types';

const { ENTRIES, PROJECT_WISE } = ROUTES.SITE.PROJECT.DAILY_PROGRESS_TAB;

/** Daily progress (DSR) views, in the workspace menu bar: the entries, and reporting per project. */
export const DSR_TABS: ITabItem[] = [
  {
    route: ENTRIES,
    label: 'Entries',
    icon: ICONS.COMMON.LIST,
    description: 'Every daily status report',
  },
  {
    route: PROJECT_WISE,
    label: 'Project wise',
    icon: ICONS.SITE.BUILDING,
    description: 'Reports summed up per project',
  },
];
