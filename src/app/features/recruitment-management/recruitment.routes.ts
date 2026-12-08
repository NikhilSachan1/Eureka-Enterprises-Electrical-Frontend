import { Routes } from '@angular/router';
import { ROUTES } from '@shared/constants';

export const RECRUITMENT_MANAGEMENT_ROUTES: Routes = [
  {
    path: '',
    redirectTo: ROUTES.RECRUITMENT.JOB_OPENING.LIST,
    pathMatch: 'full',
  },
  {
    path: '',
    loadChildren: () =>
      import('./job-opening-management/job-opening.routes').then(
        m => m.JOB_OPENING_MANAGEMENT_ROUTES
      ),
  },
];
