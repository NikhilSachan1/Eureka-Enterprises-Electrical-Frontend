import { Routes } from '@angular/router';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import {
  candidateAuthGuard,
  candidateGuestGuard,
} from './guards/candidate-auth.guard';
import { careerTestLeaveGuard } from './guards/career-test-leave.guard';

/** `/career/...`: the careers portal for job seekers, apart from the employee app. */
export const CAREER_PORTAL_ROUTES: Routes = [
  {
    path: ROUTE_BASE_PATHS.CAREER.AUTH,
    canActivate: [candidateGuestGuard],
    children: [
      {
        path: ROUTES.CAREER.AUTH.LOGIN,
        loadComponent: () =>
          import('./components/candidate-login/candidate-login.component').then(
            m => m.CandidateLoginComponent
          ),
      },
      {
        path: ROUTES.CAREER.AUTH.SIGNUP,
        loadComponent: () =>
          import(
            './components/candidate-signup/candidate-signup.component'
          ).then(m => m.CandidateSignupComponent),
      },
      {
        path: ROUTES.CAREER.AUTH.VERIFY_EMAIL,
        loadComponent: () =>
          import(
            './components/candidate-verify-email/candidate-verify-email.component'
          ).then(m => m.CandidateVerifyEmailComponent),
      },
      {
        path: ROUTES.CAREER.AUTH.FORGOT_PASSWORD,
        loadComponent: () =>
          import(
            './components/candidate-forgot-password/candidate-forgot-password.component'
          ).then(m => m.CandidateForgotPasswordComponent),
      },
      {
        path: ROUTES.CAREER.AUTH.RESET_PASSWORD,
        loadComponent: () =>
          import(
            './components/candidate-reset-password/candidate-reset-password.component'
          ).then(m => m.CandidateResetPasswordComponent),
      },
      { path: '**', redirectTo: ROUTES.CAREER.AUTH.LOGIN },
    ],
  },
  {
    path: '',
    canActivate: [candidateAuthGuard],
    loadComponent: () =>
      import('./components/career-layout/career-layout.component').then(
        m => m.CareerLayoutComponent
      ),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./components/career-home/career-home.component').then(
            m => m.CareerHomeComponent
          ),
      },
      {
        path: ROUTES.CAREER.PROFILE,
        loadComponent: () =>
          import('./components/career-profile/career-profile.component').then(
            m => m.CareerProfileComponent
          ),
      },
      {
        path: ROUTES.CAREER.APPLICATIONS,
        loadComponent: () =>
          import(
            './components/career-applications/career-applications.component'
          ).then(m => m.CareerApplicationsComponent),
      },
      {
        path: `${ROUTES.CAREER.TESTS}/:testId`,
        loadComponent: () =>
          import('./components/career-test/career-test.component').then(
            m => m.CareerTestComponent
          ),
        canDeactivate: [careerTestLeaveGuard],
      },
      {
        path: `${ROUTES.CAREER.OFFERS}/:offerId`,
        loadComponent: () =>
          import('./components/career-offer/career-offer.component').then(
            m => m.CareerOfferComponent
          ),
      },
      {
        path: ROUTES.CAREER.POLICIES,
        loadComponent: () =>
          import('./components/career-policies/career-policies.component').then(
            m => m.CareerPoliciesComponent
          ),
      },
      {
        // The portfolio's Apply Now lands here.
        path: `${ROUTE_BASE_PATHS.CAREER.JOBS}/:jobId/${ROUTES.CAREER.APPLY}`,
        loadComponent: () =>
          import('./components/career-apply/career-apply.component').then(
            m => m.CareerApplyComponent
          ),
      },
      { path: '**', redirectTo: '' },
    ],
  },
];
