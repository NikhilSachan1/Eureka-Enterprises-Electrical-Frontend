import { Routes } from '@angular/router';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';

import { authGuard, GuestGuard } from '@core/guards';
import { withUnsavedChangesGuard } from '@core/guards/unsaved-changes.guard';
import { GetPublicAssetDetailResolver } from '@features/asset-management/resolvers/get-public-asset-detail.resolver';
import { getPublicEmployeeResolver } from '@features/employee-management/resolvers/get-public-employee.resolver';

export const routes: Routes = [
  // Public asset detail (QR scan) — `/public/asset/:assetMasterId`
  {
    path: `${ROUTE_BASE_PATHS.PUBLIC}/${ROUTE_BASE_PATHS.ASSET}/:assetMasterId`,
    loadComponent: () =>
      import(
        './features/asset-management/components/public-asset-detail/public-asset-detail.component'
      ).then(m => m.PublicAssetDetailComponent),
    resolve: {
      publicAsset: GetPublicAssetDetailResolver,
    },
  },

  // Employee check (ID card QR scan) — `/public/employee/:employeeId`
  {
    path: `${ROUTE_BASE_PATHS.PUBLIC}/${ROUTE_BASE_PATHS.EMPLOYEE}/:employeeId`,
    loadComponent: () =>
      import(
        './features/employee-management/components/public-employee/public-employee.component'
      ).then(m => m.PublicEmployeeComponent),
    resolve: {
      publicEmployee: getPublicEmployeeResolver,
    },
  },

  // Careers portal for job seekers: its own login, layout and guards — `/career/...`
  {
    path: ROUTE_BASE_PATHS.CAREER.BASE,
    loadChildren: () =>
      import('./features/career-portal/career.routes').then(
        m => m.CAREER_PORTAL_ROUTES
      ),
  },

  // Public routes (no sidebar)
  {
    path: '',
    loadComponent: () =>
      import(
        '@shared/components/layouts/public-layout/public-layout.component'
      ).then(m => m.PublicLayoutComponent),
    canActivate: [GuestGuard],
    children: [
      {
        path: '',
        redirectTo: `${ROUTE_BASE_PATHS.AUTH}/${ROUTES.AUTH.LOGIN}`,
        pathMatch: 'full',
      },
      {
        path: ROUTE_BASE_PATHS.AUTH,
        loadChildren: () =>
          import('./features/auth-management/auth-management.routes').then(
            m => m.AUTH_MANAGEMENT_ROUTES
          ),
      },
    ],
  },

  // Private routes (with sidebar)
  {
    path: '',
    loadComponent: () =>
      import(
        '@shared/components/layouts/private-layout/private-layout.component'
      ).then(m => m.PrivateLayoutComponent),
    canActivate: [authGuard],
    // Every private page asks before leaving with unsaved form input.
    children: withUnsavedChangesGuard([
      {
        path: '',
        pathMatch: 'full',
        redirectTo: ROUTE_BASE_PATHS.DASHBOARD,
      },
      {
        path: ROUTE_BASE_PATHS.DASHBOARD,
        loadChildren: () =>
          import('./features/dashboard/dashboard.routes').then(
            m => m.DASHBOARD_MANAGEMENT_ROUTES
          ),
      },
      {
        path: ROUTE_BASE_PATHS.PREFERENCES,
        loadChildren: () =>
          import('./features/preferences/preferences.routes').then(
            m => m.PREFERENCES_ROUTES
          ),
      },
      {
        path: ROUTE_BASE_PATHS.SETTINGS.BASE,
        loadChildren: () =>
          import(
            './features/settings-management/setting-management.routes'
          ).then(m => m.SETTING_MANAGEMENT_ROUTES),
      },
      {
        path: ROUTE_BASE_PATHS.EMPLOYEE,
        loadChildren: () =>
          import('./features/employee-management/employee.routes').then(
            m => m.EMPLOYEE_MANAGEMENT_ROUTES
          ),
      },
      {
        path: ROUTE_BASE_PATHS.ATTENDANCE,
        loadChildren: () =>
          import('./features/attendance-management/attendance.routes').then(
            m => m.ATTENDANCE_MANAGEMENT_ROUTES
          ),
      },
      {
        path: ROUTE_BASE_PATHS.EXPENSE,
        loadChildren: () =>
          import('./features/expense-management/expense.routes').then(
            m => m.EXPENSE_MANAGEMENT_ROUTES
          ),
      },
      {
        path: ROUTE_BASE_PATHS.LEAVE,
        loadChildren: () =>
          import('./features/leave-management/leave.routes').then(
            m => m.LEAVE_MANAGEMENT_ROUTES
          ),
      },
      {
        path: ROUTE_BASE_PATHS.ASSET,
        loadChildren: () =>
          import('./features/asset-management/asset.routes').then(
            m => m.ASSET_MANAGEMENT_ROUTES
          ),
      },
      {
        path: ROUTE_BASE_PATHS.TRANSPORT,
        loadChildren: () =>
          import('./features/transport-management/transport.routes').then(
            m => m.TRANSPORT_MANAGEMENT_ROUTES
          ),
      },
      {
        path: ROUTE_BASE_PATHS.COMPANY_PROFITABILITY,
        loadChildren: () =>
          import(
            './features/company-profitability/company-profitability.routes'
          ).then(m => m.COMPANY_PROFITABILITY_ROUTES),
      },
      {
        // It was under Project Management: old `/project/company-profitability` links still open it.
        path: `${ROUTE_BASE_PATHS.SITE.BASE}/${ROUTE_BASE_PATHS.COMPANY_PROFITABILITY}`,
        redirectTo: ROUTE_BASE_PATHS.COMPANY_PROFITABILITY,
      },
      {
        path: ROUTE_BASE_PATHS.SITE.BASE,
        loadChildren: () =>
          import('./features/site-management/site.routes').then(
            m => m.SITE_MANAGEMENT_ROUTES
          ),
      },
      {
        path: ROUTE_BASE_PATHS.COMPANY_BANK_ACCOUNT,
        loadChildren: () =>
          import(
            './features/company-bank-account-management/company-bank-account.routes'
          ).then(m => m.COMPANY_BANK_ACCOUNT_MANAGEMENT_ROUTES),
      },
      {
        path: ROUTE_BASE_PATHS.RECRUITMENT.BASE,
        loadChildren: () =>
          import('./features/recruitment-management/recruitment.routes').then(
            m => m.RECRUITMENT_MANAGEMENT_ROUTES
          ),
      },
      {
        // The ledgers moved under Project Management: old `/ledger/…` links still open them.
        path: ROUTE_BASE_PATHS.SITE.LEDGER,
        redirectTo: `${ROUTE_BASE_PATHS.SITE.BASE}/${ROUTE_BASE_PATHS.SITE.LEDGER}`,
      },
      {
        path: ROUTE_BASE_PATHS.ANNOUNCEMENT,
        loadChildren: () =>
          import('./features/announcement-management/announcement.routes').then(
            m => m.ANNOUNCEMENT_MANAGEMENT_ROUTES
          ),
      },
      {
        path: ROUTE_BASE_PATHS.RESIGNATION,
        loadChildren: () =>
          import('./features/resignation-management/resignation.routes').then(
            m => m.RESIGNATION_MANAGEMENT_ROUTES
          ),
      },
      {
        path: ROUTE_BASE_PATHS.FINAL_SETTLEMENT,
        loadChildren: () =>
          import(
            './features/final-settlement-management/final-settlement.routes'
          ).then(m => m.FINAL_SETTLEMENT_MANAGEMENT_ROUTES),
      },
      {
        path: ROUTE_BASE_PATHS.COMPANY_POLICY,
        loadChildren: () =>
          import(
            './features/company-policy-management/company-policy.routes'
          ).then(m => m.COMPANY_POLICY_MANAGEMENT_ROUTES),
      },
      {
        path: ROUTE_BASE_PATHS.MY_FILES,
        loadChildren: () =>
          import('./features/my-files-management/my-files.routes').then(
            m => m.MY_FILES_MANAGEMENT_ROUTES
          ),
      },
      {
        path: ROUTE_BASE_PATHS.PAYROLL,
        loadChildren: () =>
          import('./features/payroll-management/payroll.routes').then(
            m => m.PAYROLL_MANAGEMENT_ROUTES
          ),
      },
      {
        path: ROUTE_BASE_PATHS.PAYMENT_HUB,
        loadChildren: () =>
          import(
            './features/centralized-payment-management/centralized-payment.routes'
          ).then(m => m.CENTRALIZED_PAYMENT_MANAGEMENT_ROUTES),
      },
      {
        path: '**',
        redirectTo: ROUTE_BASE_PATHS.DASHBOARD,
      },
    ]),
  },

  {
    path: '**',
    redirectTo: `${ROUTE_BASE_PATHS.AUTH}/${ROUTES.AUTH.LOGIN}`,
  },
];
