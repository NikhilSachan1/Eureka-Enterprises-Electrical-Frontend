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
import { CANDIDATE_SIGNUP_FORM_CONFIG } from '../../config';
import { CAREER_MESSAGES, CAREER_QUERY_PARAMS } from '../../constants';
import { CandidateAuthService } from '../../services/candidate-auth.service';
import { ICandidateSignupFormDto } from '../../types/candidate-auth.dto';

@Component({
  selector: 'app-candidate-signup',
  imports: [
    ReactiveFormsModule,
    ButtonComponent,
    InputFieldComponent,
    AuthLayoutComponent,
  ],
  templateUrl: './candidate-signup.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CandidateSignupComponent
  extends FormBase<ICandidateSignupFormDto>
  implements OnInit
{
  private readonly candidateAuthService = inject(CandidateAuthService);
  protected readonly CAREER_BRAND = CAREER_AUTH_BRAND;
  protected readonly SCREEN_ICONS = AUTH_SCREEN_ICONS;

  ngOnInit(): void {
    this.form = this.formService.createForm<ICandidateSignupFormDto>(
      CANDIDATE_SIGNUP_FORM_CONFIG,
      { destroyRef: this.destroyRef }
    );

    // Re-check "Confirm Password" when the password changes.
    this.form.formGroup
      .get('password')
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
    this.loadingService.show(CAREER_MESSAGES.LOADING.SIGNUP);
    this.form.disable();
    this.candidateAuthService
      .signup(formData)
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
            ROUTES.CAREER.AUTH.VERIFY_EMAIL,
            {
              [CAREER_QUERY_PARAMS.EMAIL]: response.email,
              [CAREER_QUERY_PARAMS.RESEND_AFTER]: response.resendAfterSeconds,
            }
          );
        },
        error: error => this.logger.error('Candidate sign up failed', error),
      });
  }

  protected onSignIn(): void {
    void this.candidateAuthService.openAuthPage(ROUTES.CAREER.AUTH.LOGIN);
  }
}
