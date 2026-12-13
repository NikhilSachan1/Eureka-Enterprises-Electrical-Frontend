import { Routes } from '@angular/router';
import { ROUTES } from '@shared/constants';
import { permissionGuard } from '@core/guards';
import { APP_PERMISSION } from '@core/constants';

export const JOB_OPENING_MANAGEMENT_ROUTES: Routes = [
  {
    path: '',
    redirectTo: ROUTES.RECRUITMENT.JOB_OPENING.LIST,
    pathMatch: 'full',
  },
  {
    path: ROUTES.RECRUITMENT.JOB_OPENING.LIST,
    loadComponent: () =>
      import('./components/get-job-opening/get-job-opening.component').then(
        m => m.GetJobOpeningComponent
      ),
    canActivate: [permissionGuard],
    data: {
      permissions: [APP_PERMISSION.JOB_OPENING.TABLE_VIEW],
    },
  },
  {
    path: ROUTES.RECRUITMENT.JOB_OPENING.ADD,
    loadComponent: () =>
      import('./components/add-job-opening/add-job-opening.component').then(
        m => m.AddJobOpeningComponent
      ),
    canActivate: [permissionGuard],
    data: {
      permissions: [APP_PERMISSION.JOB_OPENING.ADD],
    },
  },
  {
    path: `${ROUTES.RECRUITMENT.JOB_OPENING.EDIT}/:jobOpeningId`,
    loadComponent: () =>
      import('./components/edit-job-opening/edit-job-opening.component').then(
        m => m.EditJobOpeningComponent
      ),
    canActivate: [permissionGuard],
    data: {
      permissions: [APP_PERMISSION.JOB_OPENING.EDIT],
    },
  },
];
