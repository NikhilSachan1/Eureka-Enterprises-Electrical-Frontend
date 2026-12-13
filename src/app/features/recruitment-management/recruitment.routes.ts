import { Routes } from '@angular/router';
import { ROUTE_BASE_PATHS } from '@shared/constants';

export const RECRUITMENT_MANAGEMENT_ROUTES: Routes = [
  {
    path: '',
    redirectTo: ROUTE_BASE_PATHS.RECRUITMENT.JOB_OPENING,
    pathMatch: 'full',
  },
  {
    path: ROUTE_BASE_PATHS.RECRUITMENT.JOB_OPENING,
    loadChildren: () =>
      import('./job-opening-management/job-opening.routes').then(
        m => m.JOB_OPENING_MANAGEMENT_ROUTES
      ),
  },
  {
    path: ROUTE_BASE_PATHS.RECRUITMENT.JOB_APPLICATION,
    loadChildren: () =>
      import('./job-application-management/job-application.routes').then(
        m => m.JOB_APPLICATION_MANAGEMENT_ROUTES
      ),
  },
  {
    path: ROUTE_BASE_PATHS.RECRUITMENT.MCQ_QUESTION,
    loadChildren: () =>
      import('./mcq-question-management/mcq-question.routes').then(
        m => m.MCQ_QUESTION_MANAGEMENT_ROUTES
      ),
  },
];
