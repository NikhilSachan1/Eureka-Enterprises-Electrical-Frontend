import { ICONS, ROUTES } from '@shared/constants';
import { ITabItem } from '@shared/types';

const { ENTRIES, EMPLOYEE_WISE, PROJECT_WISE } =
  ROUTES.SITE.PROJECT.ALLOCATION_HISTORY_TAB;

/** Allocation history views: the entries, and the same history per employee and per project. */
export const ALLOCATION_HISTORY_TABS: ITabItem[] = [
  {
    route: ENTRIES,
    label: 'Entries',
    icon: ICONS.COMMON.LIST,
    description: 'Every allocation, start to end',
  },
  {
    route: EMPLOYEE_WISE,
    label: 'Employee wise',
    icon: ICONS.COMMON.USERS,
    description: 'Where each person has worked',
  },
  {
    route: PROJECT_WISE,
    label: 'Project wise',
    icon: ICONS.SITE.BUILDING,
    description: 'Who has worked on each project',
  },
];
