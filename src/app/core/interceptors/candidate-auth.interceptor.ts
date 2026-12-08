import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
  HttpStatusCode,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, catchError, switchMap, throwError } from 'rxjs';
import { API_ROUTES, CANDIDATE_API_PREFIX } from '@core/constants';
import { CandidateAuthService } from '@features/career-portal/services/candidate-auth.service';
import { CandidateSessionService } from '@features/career-portal/services/candidate-session.service';

/**
 * Careers portal: puts the candidate token on candidate API calls (the employee AuthInterceptor
 * skips them) and, on a 401, refreshes the candidate session once and retries.
 */
export const CandidateAuthInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  if (!isCandidateRequest(req) || isRefreshRequest(req)) {
    return next(req);
  }

  const session = inject(CandidateSessionService);
  const authService = inject(CandidateAuthService);
  const token = session.getAccessToken();
  if (!token) {
    return next(req);
  }

  return next(withToken(req, token)).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== HttpStatusCode.Unauthorized) {
        return throwError(() => error);
      }
      return authService.refreshSession().pipe(
        switchMap(refreshed => next(withToken(req, refreshed.accessToken))),
        catchError(refreshError => {
          authService.endSession();
          return throwError(() => refreshError);
        })
      );
    })
  );
};

function isCandidateRequest(req: HttpRequest<unknown>): boolean {
  return req.url.includes(`/${CANDIDATE_API_PREFIX}`);
}

function isRefreshRequest(req: HttpRequest<unknown>): boolean {
  return req.url.includes(API_ROUTES.CAREER.AUTH.REFRESH_TOKEN);
}

function withToken(
  req: HttpRequest<unknown>,
  token: string
): HttpRequest<unknown> {
  return req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
}
