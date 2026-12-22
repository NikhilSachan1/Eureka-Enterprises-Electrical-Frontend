import { Routes } from '@angular/router';
import { ROUTES } from '@shared/constants';
import { permissionGuard } from '@core/guards';
import { APP_PERMISSION } from '@core/constants';

/** `/final-settlement/...`: full and final settlements of leaving employees. */
export const FINAL_SETTLEMENT_MANAGEMENT_ROUTES: Routes = [
  {
    path: '',
    redirectTo: ROUTES.FINAL_SETTLEMENT.LIST,
    pathMatch: 'full',
  },
  {
    path: ROUTES.FINAL_SETTLEMENT.LIST,
    loadComponent: () =>
      import(
        './components/get-final-settlement/get-final-settlement.component'
      ).then(m => m.GetFinalSettlementComponent),
    canActivate: [permissionGuard],
    data: { permissions: [APP_PERMISSION.FINAL_SETTLEMENT.TABLE_VIEW] },
  },
  {
    path: `${ROUTES.FINAL_SETTLEMENT.VIEW}/:settlementId`,
    loadComponent: () =>
      import(
        './components/detail-final-settlement/detail-final-settlement.component'
      ).then(m => m.DetailFinalSettlementComponent),
    canActivate: [permissionGuard],
    data: { permissions: [APP_PERMISSION.FINAL_SETTLEMENT.TABLE_VIEW] },
  },
];
