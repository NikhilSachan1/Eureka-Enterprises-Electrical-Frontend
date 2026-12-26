import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  OnInit,
  output,
  signal,
  WritableSignal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { LoggerService } from '@core/services';
import { ECtcPeriod } from '@features/recruitment-shared/types/candidate-profile.enum';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { FormService, NotificationService } from '@shared/services';
import { IEnhancedForm } from '@shared/types';
import { buildCandidateSalaryFormConfig } from '../../config';
import { CAREER_PROFILE_MESSAGES } from '../../constants';
import { CandidateProfileService } from '../../services/candidate-profile.service';
import {
  ICandidateProfileDto,
  ICandidateSalaryNoticeFormDto,
} from '../../types/candidate-profile.dto';
import {
  toNoticeOptions,
  toSalaryFormValues,
  toYearlyCtcNote,
} from '../../utils/candidate-profile.util';

/** Profile step: current and expected salary, and when the candidate can join. */
@Component({
  selector: 'app-profile-salary-step',
  imports: [ReactiveFormsModule, InputFieldComponent],
  templateUrl: './profile-salary-step.component.html',
  styleUrl: './profile-salary-step.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileSalaryStepComponent implements OnInit {
  private readonly formService = inject(FormService);
  private readonly profileService = inject(CandidateProfileService);
  private readonly notificationService = inject(NotificationService);
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);

  readonly profile = input.required<ICandidateProfileDto>();
  readonly noticePeriodDays = input.required<number[]>();
  readonly saved = output();

  protected readonly isFresher = computed(
    () => this.profile().educationExperience.isFresher === true
  );
  protected readonly isServingNotice = signal(false);
  protected readonly isSaving = signal(false);
  private readonly ctcPeriod = signal<ECtcPeriod | null>(null);
  private readonly expectedCtc = signal<number | null>(null);

  /** A monthly amount, shown as the yearly one HR will see. */
  protected readonly yearlyNote = computed(() =>
    toYearlyCtcNote(this.ctcPeriod(), this.expectedCtc())
  );

  protected form!: IEnhancedForm<ICandidateSalaryNoticeFormDto>;

  ngOnInit(): void {
    const saved = this.profile().salaryNotice;
    this.isServingNotice.set(saved.isServingNotice);
    this.form = this.formService.createForm(
      buildCandidateSalaryFormConfig(
        this.isFresher(),
        toNoticeOptions(this.noticePeriodDays())
      ),
      { destroyRef: this.destroyRef, defaultValues: toSalaryFormValues(saved) }
    );
    this.form.formGroup
      .get('isServingNotice')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(isServing => this.isServingNotice.set(Boolean(isServing)));
    this.trackValue('ctcPeriod', this.ctcPeriod);
    this.trackValue('expectedCtc', this.expectedCtc);
  }

  private trackValue<T>(
    field: 'ctcPeriod' | 'expectedCtc',
    target: WritableSignal<T | null>
  ): void {
    const control = this.form.formGroup.get(field);
    target.set((control?.value as T) ?? null);
    control?.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(value => target.set((value as T) ?? null));
  }

  protected onSave(): void {
    if (!this.form.validateAndMarkTouched() || !this.checkLastWorkingDay()) {
      return;
    }
    const formData = this.form.getData();
    this.isSaving.set(true);
    this.profileService
      .saveSalaryNotice({
        ...formData,
        currentCtc: this.isFresher() ? null : formData.currentCtc,
        isServingNotice: !this.isFresher() && Boolean(formData.isServingNotice),
      })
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
        error: error =>
          this.logger.error('Saving salary details failed', error),
      });
  }

  private checkLastWorkingDay(): boolean {
    const { isServingNotice, lastWorkingDay } = this.form.getData();
    if (this.isFresher() || !isServingNotice || lastWorkingDay) {
      return true;
    }
    const control = this.form.formGroup.get('lastWorkingDay');
    control?.setErrors({
      customMessage: CAREER_PROFILE_MESSAGES.ERROR.LAST_DAY_REQUIRED,
    });
    control?.markAsTouched();
    return false;
  }
}
