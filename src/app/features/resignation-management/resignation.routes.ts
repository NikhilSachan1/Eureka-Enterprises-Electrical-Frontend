import { Routes } from '@angular/router';
import { ROUTES } from '@shared/constants';
import { permissionGuard } from '@core/guards';
import { APP_PERMISSION } from '@core/constants';

/** `/resignation/...`: HR's list, and the user's own resignation. */
export const RESIGNATION_MANAGEMENT_ROUTES: Routes = [
  {
    path: '',
    redirectTo: ROUTES.RESIGNATION.MINE,
    pathMatch: 'full',
  },
  {
    path: ROUTES.RESIGNATION.MINE,
    loadComponent: () =>
      import('./components/my-resignation/my-resignation.component').then(
        m => m.MyResignationComponent
      ),
    canActivate: [permissionGuard],
    data: { permissions: [APP_PERMISSION.RESIGNATION.SUBMIT_OWN] },
  },
  {
    path: ROUTES.RESIGNATION.LIST,
    loadComponent: () =>
      import('./components/get-resignation/get-resignation.component').then(
        m => m.GetResignationComponent
      ),
    canActivate: [permissionGuard],
    data: { permissions: [APP_PERMISSION.RESIGNATION.TABLE_VIEW] },
  },
];
