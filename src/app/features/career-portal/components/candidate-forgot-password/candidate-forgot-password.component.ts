import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { ButtonComponent } from '@shared/components/button/button.component';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { FormBase } from '@shared/base/form.base';
import { ROUTES } from '@shared/constants';
import { AuthLayoutComponent } from '@features/auth-management/shared/auth-layout.component';
import {
  AUTH_SCREEN_ICONS,
  CAREER_AUTH_BRAND,
} from '@features/auth-management/constants';
import { CANDIDATE_FORGOT_PASSWORD_FORM_CONFIG } from '../../config';
import {
  CAREER_MESSAGES,
  CAREER_OTP_RESEND_SECONDS,
  CAREER_QUERY_PARAMS,
} from '../../constants';
import { CandidateAuthService } from '../../services/candidate-auth.service';
import { ICandidateForgotPasswordFormDto } from '../../types/candidate-auth.dto';

@Component({
  selector: 'app-candidate-forgot-password',
  imports: [
    ReactiveFormsModule,
    ButtonComponent,
    InputFieldComponent,
    AuthLayoutComponent,
  ],
  templateUrl: './candidate-forgot-password.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CandidateForgotPasswordComponent
  extends FormBase<ICandidateForgotPasswordFormDto>
  implements OnInit
{
  private readonly candidateAuthService = inject(CandidateAuthService);
  protected readonly CAREER_BRAND = CAREER_AUTH_BRAND;
  protected readonly SCREEN_ICONS = AUTH_SCREEN_ICONS;

  ngOnInit(): void {
    this.form = this.formService.createForm<ICandidateForgotPasswordFormDto>(
      CANDIDATE_FORGOT_PASSWORD_FORM_CONFIG,
      { destroyRef: this.destroyRef }
    );
  }

  protected override tracksUnsavedChanges(): boolean {
    return false;
  }

  protected override handleSubmit(): void {
    const formData = this.form.getData();
    this.loadingService.show(CAREER_MESSAGES.LOADING.SEND_CODE);
    this.form.disable();
    this.candidateAuthService
      .forgotPassword(formData)
      .pipe(
        finalize(() => {
          this.loadingService.hide();
          this.form.enable();
          this.isSubmitting.set(false);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: response => {
          this.notificationService.success(response.message);
          void this.candidateAuthService.openAuthPage(
            ROUTES.CAREER.AUTH.RESET_PASSWORD,
            {
              [CAREER_QUERY_PARAMS.EMAIL]: formData.email.trim().toLowerCase(),
              [CAREER_QUERY_PARAMS.RESEND_AFTER]: CAREER_OTP_RESEND_SECONDS,
            }
          );
        },
        error: error =>
          this.logger.error('Candidate forgot password failed', error),
      });
  }

  protected onBackToLogin(): void {
    void this.candidateAuthService.openAuthPage(ROUTES.CAREER.AUTH.LOGIN);
  }
}
