import { inject, Injectable } from '@angular/core';
import { Params, Router } from '@angular/router';
import { Observable, finalize, shareReplay, tap } from 'rxjs';
import { ApiService, LoggerService } from '@core/services';
import { API_ROUTES } from '@core/constants';
import { RouterNavigationService } from '@shared/services';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import {
  CandidateForgotPasswordRequestSchema,
  CandidateLoginRequestSchema,
  CandidateLoginResponseSchema,
  CandidateMessageSchema,
  CandidateOtpSentSchema,
  CandidateRefreshTokenRequestSchema,
  CandidateResendOtpRequestSchema,
  CandidateResendOtpResponseSchema,
  CandidateResetPasswordRequestSchema,
  CandidateSchema,
  CandidateSessionSchema,
  CandidateSignupRequestSchema,
  CandidateVerifyEmailRequestSchema,
} from '../schemas';
import {
  ICandidateDto,
  ICandidateForgotPasswordFormDto,
  ICandidateLoginFormDto,
  ICandidateLoginResponseDto,
  ICandidateMessageDto,
  ICandidateOtpSentDto,
  ICandidateResendOtpResponseDto,
  ICandidateResetPasswordFormDto,
  ICandidateSessionDto,
  ICandidateSignupFormDto,
} from '../types/candidate-auth.dto';
import { ECandidateOtpPurpose } from '../types/candidate-auth.enum';
import { CandidateSessionService } from './candidate-session.service';
import { isCandidateSession } from '../utils/candidate-session.util';

/** Careers-portal sign up, email verification, sign in and password reset. */
@Injectable({ providedIn: 'root' })
export class CandidateAuthService {
  private readonly apiService = inject(ApiService);
  private readonly logger = inject(LoggerService);
  private readonly session = inject(CandidateSessionService);
  private readonly routerNavigationService = inject(RouterNavigationService);
  private readonly router = inject(Router);

  /** One refresh at a time; requests that hit a 401 meanwhile wait for it. */
  private refreshInFlight$: Observable<ICandidateSessionDto> | null = null;

  signup(formData: ICandidateSignupFormDto): Observable<ICandidateOtpSentDto> {
    return this.apiService.postValidated(
      API_ROUTES.CAREER.AUTH.SIGNUP,
      {
        request: CandidateSignupRequestSchema,
        response: CandidateOtpSentSchema,
      },
      formData
    );
  }

  verifyEmail(email: string, otp: string): Observable<ICandidateSessionDto> {
    return this.apiService
      .postValidated(
        API_ROUTES.CAREER.AUTH.VERIFY_EMAIL,
        {
          request: CandidateVerifyEmailRequestSchema,
          response: CandidateSessionSchema,
        },
        { email, otp }
      )
      .pipe(tap(session => this.session.save(session)));
  }

  resendOtp(
    email: string,
    purpose: ECandidateOtpPurpose
  ): Observable<ICandidateResendOtpResponseDto> {
    return this.apiService.postValidated(
      API_ROUTES.CAREER.AUTH.RESEND_OTP,
      {
        request: CandidateResendOtpRequestSchema,
        response: CandidateResendOtpResponseSchema,
      },
      { email, purpose }
    );
  }

  /** A verified account gets a session; an unverified one gets a new code. */
  login(
    formData: ICandidateLoginFormDto
  ): Observable<ICandidateLoginResponseDto> {
    return this.apiService
      .postValidated(
        API_ROUTES.CAREER.AUTH.LOGIN,
        {
          request: CandidateLoginRequestSchema,
          response: CandidateLoginResponseSchema,
        },
        formData
      )
      .pipe(
        tap(response => {
          if (isCandidateSession(response)) {
            this.session.save(response);
          }
        })
      );
  }

  forgotPassword(
    formData: ICandidateForgotPasswordFormDto
  ): Observable<ICandidateMessageDto> {
    return this.apiService.postValidated(
      API_ROUTES.CAREER.AUTH.FORGOT_PASSWORD,
      {
        request: CandidateForgotPasswordRequestSchema,
        response: CandidateMessageSchema,
      },
      formData
    );
  }

  resetPassword(
    email: string,
    formData: ICandidateResetPasswordFormDto
  ): Observable<ICandidateSessionDto> {
    return this.apiService
      .postValidated(
        API_ROUTES.CAREER.AUTH.RESET_PASSWORD,
        {
          request: CandidateResetPasswordRequestSchema,
          response: CandidateSessionSchema,
        },
        { ...formData, email }
      )
      .pipe(tap(session => this.session.save(session)));
  }

  /** The signed-in candidate; also checks the session is still good. */
  me(): Observable<ICandidateDto> {
    return this.apiService
      .getValidated(API_ROUTES.CAREER.AUTH.ME, { response: CandidateSchema })
      .pipe(tap(candidate => this.session.updateCandidate(candidate)));
  }

  /** Used by CandidateAuthInterceptor on a 401. */
  refreshSession(): Observable<ICandidateSessionDto> {
    this.refreshInFlight$ ??= this.apiService
      .postValidated(
        API_ROUTES.CAREER.AUTH.REFRESH_TOKEN,
        {
          request: CandidateRefreshTokenRequestSchema,
          response: CandidateSessionSchema,
        },
        { refreshToken: this.session.getRefreshToken() ?? '' },
        { silent: true }
      )
      .pipe(
        tap(session => this.session.save(session)),
        finalize(() => (this.refreshInFlight$ = null)),
        shareReplay({ bufferSize: 1, refCount: false })
      );
    return this.refreshInFlight$;
  }

  /** Signs out on the server too (every device), then goes to the sign-in page. */
  logout(): void {
    this.apiService
      .postValidated(
        API_ROUTES.CAREER.AUTH.LOGOUT,
        { response: CandidateMessageSchema },
        {},
        { silent: true }
      )
      .pipe(finalize(() => this.endSession()))
      .subscribe({
        error: error => this.logger.warn('Candidate logout call failed', error),
      });
  }

  /** Drops the local session and shows the sign-in page. */
  endSession(): void {
    this.session.clear();
    void this.openAuthPage(ROUTES.CAREER.AUTH.LOGIN);
  }

  /** One of the careers auth pages (ROUTES.CAREER.AUTH), e.g. verify-email with the email. */
  openAuthPage(page: string, queryParams?: Params): Promise<boolean> {
    return this.router.navigate(
      [ROUTE_BASE_PATHS.CAREER.BASE, ROUTE_BASE_PATHS.CAREER.AUTH, page],
      { queryParams }
    );
  }

  /** After sign in: back to the page the guard sent the candidate away from, or the home page. */
  navigateAfterSignIn(): Promise<boolean> {
    const redirectUrl = this.session.takeRedirect();
    if (redirectUrl) {
      return this.routerNavigationService.navigateByUrl(redirectUrl, {
        replaceUrl: true,
      });
    }
    return this.routerNavigationService.navigateToRoute(
      [ROUTE_BASE_PATHS.CAREER.BASE],
      { replaceUrl: true }
    );
  }
}
