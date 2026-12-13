import { Routes } from '@angular/router';
import { ROUTES } from '@shared/constants';
import { permissionGuard } from '@core/guards';
import { APP_PERMISSION } from '@core/constants';
import { jobApplicationJobOptionsResolver } from './resolvers/job-application-job-options.resolver';
import { JOB_APPLICATION_JOB_OPTIONS_KEY } from './constants';

export const JOB_APPLICATION_MANAGEMENT_ROUTES: Routes = [
  {
    path: '',
    redirectTo: ROUTES.RECRUITMENT.JOB_APPLICATION.LIST,
    pathMatch: 'full',
  },
  {
    path: ROUTES.RECRUITMENT.JOB_APPLICATION.LIST,
    loadComponent: () =>
      import(
        './components/get-job-application/get-job-application.component'
      ).then(m => m.GetJobApplicationComponent),
    canActivate: [permissionGuard],
    resolve: {
      [JOB_APPLICATION_JOB_OPTIONS_KEY]: jobApplicationJobOptionsResolver,
    },
    data: {
      permissions: [APP_PERMISSION.JOB_APPLICATION.TABLE_VIEW],
    },
  },
  {
    path: `${ROUTES.RECRUITMENT.JOB_APPLICATION.VIEW}/:applicationId`,
    loadComponent: () =>
      import(
        './components/get-job-application-detail/get-job-application-detail.component'
      ).then(m => m.GetJobApplicationDetailComponent),
    canActivate: [permissionGuard],
    data: {
      permissions: [APP_PERMISSION.JOB_APPLICATION.TABLE_VIEW],
    },
  },
  {
    path: `${ROUTES.RECRUITMENT.JOB_APPLICATION.VIEW}/:applicationId/${ROUTES.RECRUITMENT.JOB_APPLICATION.OFFER}`,
    loadComponent: () =>
      import(
        './components/send-offer-job-application/send-offer-job-application.component'
      ).then(m => m.SendOfferJobApplicationComponent),
    canActivate: [permissionGuard],
    data: {
      permissions: [APP_PERMISSION.JOB_APPLICATION.CHANGE_STATUS],
    },
  },
];
