import { Routes } from '@angular/router';
import { ROUTES } from '@shared/constants';
import { permissionGuard } from '@core/guards';
import { APP_PERMISSION } from '@core/constants';

/** `/company-policy/...`: every employee reads the policy; HR manages it. */
export const COMPANY_POLICY_MANAGEMENT_ROUTES: Routes = [
  {
    path: '',
    redirectTo: ROUTES.COMPANY_POLICY.VIEW,
    pathMatch: 'full',
  },
  {
    path: ROUTES.COMPANY_POLICY.VIEW,
    loadComponent: () =>
      import(
        './components/get-company-policy/get-company-policy.component'
      ).then(m => m.GetCompanyPolicyComponent),
  },
  {
    path: ROUTES.COMPANY_POLICY.MANAGE,
    loadComponent: () =>
      import(
        './components/manage-company-policy/manage-company-policy.component'
      ).then(m => m.ManageCompanyPolicyComponent),
    canActivate: [permissionGuard],
    data: { permissions: [APP_PERMISSION.COMPANY_POLICY.MANAGE] },
  },
  {
    path: ROUTES.COMPANY_POLICY.ADD,
    loadComponent: () =>
      import(
        './components/add-company-policy/add-company-policy.component'
      ).then(m => m.AddCompanyPolicyComponent),
    canActivate: [permissionGuard],
    data: { permissions: [APP_PERMISSION.COMPANY_POLICY.MANAGE] },
  },
  {
    path: `${ROUTES.COMPANY_POLICY.EDIT}/:policyId`,
    loadComponent: () =>
      import(
        './components/edit-company-policy/edit-company-policy.component'
      ).then(m => m.EditCompanyPolicyComponent),
    canActivate: [permissionGuard],
    data: { permissions: [APP_PERMISSION.COMPANY_POLICY.MANAGE] },
  },
];
