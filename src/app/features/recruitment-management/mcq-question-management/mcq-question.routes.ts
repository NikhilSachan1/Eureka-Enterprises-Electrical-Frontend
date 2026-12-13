import { Routes } from '@angular/router';
import { ROUTES } from '@shared/constants';
import { permissionGuard } from '@core/guards';
import { APP_PERMISSION } from '@core/constants';

export const MCQ_QUESTION_MANAGEMENT_ROUTES: Routes = [
  {
    path: '',
    redirectTo: ROUTES.RECRUITMENT.MCQ_QUESTION.LIST,
    pathMatch: 'full',
  },
  {
    path: ROUTES.RECRUITMENT.MCQ_QUESTION.LIST,
    loadComponent: () =>
      import('./components/get-mcq-question/get-mcq-question.component').then(
        m => m.GetMcqQuestionComponent
      ),
    canActivate: [permissionGuard],
    data: { permissions: [APP_PERMISSION.MCQ.TABLE_VIEW] },
  },
  {
    path: ROUTES.RECRUITMENT.MCQ_QUESTION.ADD,
    loadComponent: () =>
      import('./components/add-mcq-question/add-mcq-question.component').then(
        m => m.AddMcqQuestionComponent
      ),
    canActivate: [permissionGuard],
    data: { permissions: [APP_PERMISSION.MCQ.MANAGE] },
  },
  {
    path: ROUTES.RECRUITMENT.MCQ_QUESTION.IMPORT,
    loadComponent: () =>
      import(
        './components/import-mcq-question/import-mcq-question.component'
      ).then(m => m.ImportMcqQuestionComponent),
    canActivate: [permissionGuard],
    data: { permissions: [APP_PERMISSION.MCQ.MANAGE] },
  },
  {
    path: `${ROUTES.RECRUITMENT.MCQ_QUESTION.EDIT}/:questionId`,
    loadComponent: () =>
      import('./components/edit-mcq-question/edit-mcq-question.component').then(
        m => m.EditMcqQuestionComponent
      ),
    canActivate: [permissionGuard],
    data: { permissions: [APP_PERMISSION.MCQ.MANAGE] },
  },
];
