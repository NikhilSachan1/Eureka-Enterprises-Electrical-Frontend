import { Routes } from '@angular/router';
import { APP_PERMISSION } from '@core/constants';
import { permissionGuard } from '@core/guards';

export const COMPANY_PROFITABILITY_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import(
        './components/get-company-profitability/get-company-profitability.component'
      ).then(m => m.GetCompanyProfitabilityComponent),
    canActivate: [permissionGuard],
    data: {
      permissions: [APP_PERMISSION.PROJECT.COMPANY_PROFITABILITY],
    },
  },
];
