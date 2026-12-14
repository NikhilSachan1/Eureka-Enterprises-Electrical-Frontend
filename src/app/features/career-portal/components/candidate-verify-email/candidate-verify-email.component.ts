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
import { CANDIDATE_VERIFY_EMAIL_FORM_CONFIG } from '../../config';
import {
  CAREER_MESSAGES,
  CAREER_OTP_RESEND_SECONDS,
  CAREER_QUERY_PARAMS,
} from '../../constants';
import { CandidateAuthService } from '../../services/candidate-auth.service';
import { ICandidateVerifyEmailFormDto } from '../../types/candidate-auth.dto';
import { ECandidateOtpPurpose } from '../../types/candidate-auth.enum';
import { createResendCountdown } from '../../utils/resend-countdown.util';

@Component({
  selector: 'app-candidate-verify-email',
  imports: [
    ReactiveFormsModule,
    ButtonComponent,
    InputFieldComponent,
    AuthLayoutComponent,
  ],
  templateUrl: './candidate-verify-email.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CandidateVerifyEmailComponent
  extends FormBase<ICandidateVerifyEmailFormDto>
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
      void this.candidateAuthService.openAuthPage(ROUTES.CAREER.AUTH.LOGIN);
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

    this.form = this.formService.createForm<ICandidateVerifyEmailFormDto>(
      CANDIDATE_VERIFY_EMAIL_FORM_CONFIG,
      { destroyRef: this.destroyRef }
    );
  }

  protected override tracksUnsavedChanges(): boolean {
    return false;
  }

  protected override handleSubmit(): void {
    // Read the values first: a disabled form has none.
    const formData = this.form.getData();
    this.loadingService.show(CAREER_MESSAGES.LOADING.VERIFY);
    this.form.disable();
    this.candidateAuthService
      .verifyEmail(this.email(), formData.otp)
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
          this.notificationService.success(CAREER_MESSAGES.SUCCESS.VERIFIED);
          void this.candidateAuthService.navigateAfterSignIn();
        },
        error: error =>
          this.logger.error('Candidate email verification failed', error),
      });
  }

  protected onResend(): void {
    if (this.resendCountdown.secondsLeft() > 0 || this.isResending()) {
      return;
    }
    this.isResending.set(true);
    this.candidateAuthService
      .resendOtp(this.email(), ECandidateOtpPurpose.VERIFY_EMAIL)
      .pipe(
        finalize(() => this.isResending.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: response => {
          this.notificationService.success(CAREER_MESSAGES.SUCCESS.CODE_SENT);
          this.resendCountdown.start(
            typeof response['resendAfterSeconds'] === 'number'
              ? response['resendAfterSeconds']
              : CAREER_OTP_RESEND_SECONDS
          );
        },
        error: error =>
          this.logger.error('Resending the verification code failed', error),
      });
  }

  protected onBackToLogin(): void {
    void this.candidateAuthService.openAuthPage(ROUTES.CAREER.AUTH.LOGIN);
  }
}
