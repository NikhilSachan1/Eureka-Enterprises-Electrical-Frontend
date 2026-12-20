import { UserOption } from '@shared/types';
import { ICONS, ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';

/**
 * Primary user menu options
 */
export const primaryUserOptions: UserOption[] = [
  {
    id: 'profile',
    label: 'My Profile',
    icon: ICONS.EMPLOYEE.USER,
    path: `${ROUTE_BASE_PATHS.EMPLOYEE}/${ROUTES.EMPLOYEE.MY_PROFILE}`,
    employeeOnly: true,
  },
  {
    id: 'id-card',
    label: 'My ID Card',
    icon: ICONS.COMMON.ID_CARD,
    path: `${ROUTE_BASE_PATHS.EMPLOYEE}/${ROUTES.EMPLOYEE.MY_ID_CARD}`,
    employeeOnly: true,
  },
  {
    id: 'company-policy',
    label: 'Company Policy',
    icon: ICONS.COMMON.BOOK,
    path: `${ROUTE_BASE_PATHS.COMPANY_POLICY}/${ROUTES.COMPANY_POLICY.VIEW}`,
  },
];

/**
 * Secondary user menu options
 */
export const secondaryUserOptions: UserOption[] = [
  {
    id: 'preferences',
    label: 'Preferences',
    icon: ICONS.SETTINGS.SLIDERS,
    path: ROUTE_BASE_PATHS.PREFERENCES,
  },
  {
    id: 'logout',
    label: 'Logout',
    icon: ICONS.ACTIONS.POWER_OFF,
    variant: 'danger',
  },
];
