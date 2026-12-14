import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { ButtonComponent } from '@shared/components/button/button.component';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { FormBase } from '@shared/base/form.base';
import { ROUTES } from '@shared/constants';
import { RouterNavigationService } from '@shared/services';
import { AuthLayoutComponent } from '@features/auth-management/shared/auth-layout.component';
import {
  AUTH_SCREEN_ICONS,
  CAREER_AUTH_BRAND,
} from '@features/auth-management/constants';
import { CANDIDATE_RESET_PASSWORD_FORM_CONFIG } from '../../config';
import {
  CAREER_MESSAGES,
  CAREER_OTP_RESEND_SECONDS,
  CAREER_QUERY_PARAMS,
} from '../../constants';
import { CandidateAuthService } from '../../services/candidate-auth.service';
import { ICandidateResetPasswordFormDto } from '../../types/candidate-auth.dto';
import { createResendCountdown } from '../../utils/resend-countdown.util';

@Component({
  selector: 'app-candidate-reset-password',
  imports: [
    ReactiveFormsModule,
    ButtonComponent,
    InputFieldComponent,
    AuthLayoutComponent,
  ],
  templateUrl: './candidate-reset-password.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CandidateResetPasswordComponent
  extends FormBase<ICandidateResetPasswordFormDto>
  implements OnInit
{
  private readonly candidateAuthService = inject(CandidateAuthService);
  protected readonly CAREER_BRAND = CAREER_AUTH_BRAND;
  protected readonly SCREEN_ICONS = AUTH_SCREEN_ICONS;
  private readonly routerNavigationService = inject(RouterNavigationService);

  protected readonly email = signal('');
  protected readonly isResending = signal(false);
  protected readonly resendCountdown = createResendCountdown(this.destroyRef);
  protected readonly resendLabel = computed(() => {
    const seconds = this.resendCountdown.secondsLeft();
    return seconds > 0 ? `Resend code in ${seconds}s` : 'Resend code';
  });

  ngOnInit(): void {
    const email = this.routerNavigationService.getRouteQueryParam(
      CAREER_QUERY_PARAMS.EMAIL
    );
    if (!email) {
      this.notificationService.error(CAREER_MESSAGES.ERROR.MISSING_EMAIL);
      void this.candidateAuthService.openAuthPage(
        ROUTES.CAREER.AUTH.FORGOT_PASSWORD
      );
      return;
    }
    this.email.set(email);

    const resendAfter = Number(
      this.routerNavigationService.getRouteQueryParam(
        CAREER_QUERY_PARAMS.RESEND_AFTER
      )
    );
    this.resendCountdown.start(
      Number.isFinite(resendAfter) ? resendAfter : CAREER_OTP_RESEND_SECONDS
    );

    this.form = this.formService.createForm<ICandidateResetPasswordFormDto>(
      CANDIDATE_RESET_PASSWORD_FORM_CONFIG,
      { destroyRef: this.destroyRef }
    );

    this.form.formGroup
      .get('newPassword')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() =>
        this.form.formGroup
          .get('confirmPassword')
          ?.updateValueAndValidity({ emitEvent: false })
      );
  }

  protected override tracksUnsavedChanges(): boolean {
    return false;
  }

  protected override handleSubmit(): void {
    // Read the values first: a disabled form has none.
    const formData = this.form.getData();
    this.loadingService.show(CAREER_MESSAGES.LOADING.RESET);
    this.form.disable();
    this.candidateAuthService
      .resetPassword(this.email(), formData)
      .pipe(
        finalize(() => {
          this.loadingService.hide();
          this.form.enable();
          this.isSubmitting.set(false);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.notificationService.success(
            CAREER_MESSAGES.SUCCESS.PASSWORD_RESET
          );
          void this.candidateAuthService.navigateAfterSignIn();
        },
        error: error =>
          this.logger.error('Candidate password reset failed', error),
      });
  }

  protected onResend(): void {
    if (this.resendCountdown.secondsLeft() > 0 || this.isResending()) {
      return;
    }
    this.isResending.set(true);
    this.candidateAuthService
      .forgotPassword({ email: this.email() })
      .pipe(
        finalize(() => this.isResending.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.notificationService.success(CAREER_MESSAGES.SUCCESS.CODE_SENT);
          this.resendCountdown.start(CAREER_OTP_RESEND_SECONDS);
        },
        error: error =>
          this.logger.error('Resending the reset code failed', error),
      });
  }

  protected onBackToLogin(): void {
    void this.candidateAuthService.openAuthPage(ROUTES.CAREER.AUTH.LOGIN);
  }
}
