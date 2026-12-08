import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { CandidateSessionService } from '../services/candidate-session.service';

/** Careers pages that need a signed-in candidate. Remembers the page for after sign in. */
export const candidateAuthGuard: CanActivateFn = (_route, state) => {
  const session = inject(CandidateSessionService);
  if (session.isSignedIn()) {
    return true;
  }
  session.rememberRedirect(state.url);
  return inject(Router).createUrlTree([
    ROUTE_BASE_PATHS.CAREER.BASE,
    ROUTE_BASE_PATHS.CAREER.AUTH,
    ROUTES.CAREER.AUTH.LOGIN,
  ]);
};

/** Sign-in and sign-up pages: a signed-in candidate goes to the careers home page. */
export const candidateGuestGuard: CanActivateFn = () => {
  const session = inject(CandidateSessionService);
  return session.isSignedIn()
    ? inject(Router).createUrlTree([ROUTE_BASE_PATHS.CAREER.BASE])
    : true;
};
