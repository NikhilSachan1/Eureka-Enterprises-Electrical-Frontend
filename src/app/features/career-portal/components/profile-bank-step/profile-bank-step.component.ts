import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { LoggerService } from '@core/services';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { FormService, NotificationService } from '@shared/services';
import { IEnhancedForm } from '@shared/types';
import { buildCandidateBankFormConfig } from '../../config';
import { CAREER_PROFILE_MESSAGES } from '../../constants';
import { CandidateProfileService } from '../../services/candidate-profile.service';
import {
  ICandidateBankFormDto,
  ICandidateProfileDto,
  ICandidateProfileOptionsDto,
} from '../../types/candidate-profile.dto';
import { toBankFormValues } from '../../utils/candidate-profile.util';

/** Optional profile part: the account the salary goes to, as add-employee asks for it. */
@Component({
  selector: 'app-profile-bank-step',
  imports: [ReactiveFormsModule, InputFieldComponent],
  templateUrl: './profile-bank-step.component.html',
  styleUrl: './profile-bank-step.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileBankStepComponent implements OnInit {
  private readonly formService = inject(FormService);
  private readonly profileService = inject(CandidateProfileService);
  private readonly notificationService = inject(NotificationService);
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);

  readonly profile = input.required<ICandidateProfileDto>();
  readonly options = input.required<ICandidateProfileOptionsDto>();
  readonly saved = output();

  protected form!: IEnhancedForm<ICandidateBankFormDto>;
  protected readonly isSaving = signal(false);

  ngOnInit(): void {
    this.form = this.formService.createForm<ICandidateBankFormDto>(
      buildCandidateBankFormConfig(this.options().banks),
      {
        destroyRef: this.destroyRef,
        defaultValues: toBankFormValues(this.profile().bank),
      }
    );
  }

  protected onSave(): void {
    if (!this.form.validateAndMarkTouched()) {
      return;
    }
    const formData = this.form.getData();
    this.isSaving.set(true);
    this.profileService
      .saveBank(formData)
      .pipe(
        finalize(() => this.isSaving.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.notificationService.success(
            CAREER_PROFILE_MESSAGES.SUCCESS.SAVED
          );
          this.saved.emit();
        },
        error: error => this.logger.error('Saving bank details failed', error),
      });
  }
}
