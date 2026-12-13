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
import { IEnhancedForm, IOptionDropdown } from '@shared/types';
import {
  buildCandidateEducationFormConfig,
  CANDIDATE_EXPERIENCE_FORM_CONFIG,
  CANDIDATE_SKILLS_FORM_CONFIG,
} from '../../config';
import {
  CAREER_PROFILE_LIMITS,
  CAREER_PROFILE_MESSAGES,
} from '../../constants';
import {
  CandidateEducationEntryFormSchema,
  CandidateExperienceEntryFormSchema,
} from '@features/recruitment-shared/schemas/candidate-profile.schema';
import { CandidateProfileService } from '../../services/candidate-profile.service';
import {
  ICandidateEducationEntryFormDto,
  ICandidateExperienceEntryFormDto,
  ICandidateProfileDto,
  ICandidateSkillsFormDto,
} from '../../types/candidate-profile.dto';
import {
  jobYears,
  toEducationFormValues,
  toExperienceFormValues,
} from '../../utils/candidate-profile.util';

/** Profile step: fresher or experienced, most recent degree and job, total experience and skills. */
@Component({
  selector: 'app-profile-education-step',
  imports: [ReactiveFormsModule, InputFieldComponent],
  templateUrl: './profile-education-step.component.html',
  styleUrl: './profile-education-step.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileEducationStepComponent implements OnInit {
  private readonly formService = inject(FormService);
  private readonly profileService = inject(CandidateProfileService);
  private readonly notificationService = inject(NotificationService);
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);

  readonly profile = input.required<ICandidateProfileDto>();
  readonly degrees = input.required<IOptionDropdown[]>();
  readonly branches = input.required<IOptionDropdown[]>();
  readonly saved = output();

  protected readonly isFresher = signal<boolean | null>(null);
  protected readonly isCurrentJob = signal(false);
  protected readonly isSaving = signal(false);
  /** A problem with the step as a whole, shown above the Save button. */
  protected readonly stepError = signal<string | null>(null);

  protected educationForm!: IEnhancedForm<ICandidateEducationEntryFormDto>;
  protected experienceForm!: IEnhancedForm<ICandidateExperienceEntryFormDto>;
  protected skillsForm!: IEnhancedForm<ICandidateSkillsFormDto>;

  ngOnInit(): void {
    const saved = this.profile().educationExperience;
    const recentJob = saved.experience[0];
    this.isFresher.set(saved.isFresher);
    this.isCurrentJob.set(recentJob?.isCurrent ?? false);

    this.educationForm = this.formService.createForm(
      buildCandidateEducationFormConfig(this.degrees(), this.branches()),
      {
        destroyRef: this.destroyRef,
        defaultValues: toEducationFormValues(saved.education[0]),
      }
    );
    this.experienceForm = this.formService.createForm(
      CANDIDATE_EXPERIENCE_FORM_CONFIG,
      {
        destroyRef: this.destroyRef,
        defaultValues: toExperienceFormValues(
          recentJob,
          saved.totalExperienceYears
        ),
      }
    );
    this.skillsForm = this.formService.createForm(
      CANDIDATE_SKILLS_FORM_CONFIG,
      {
        destroyRef: this.destroyRef,
        defaultValues: { skills: saved.skills },
      }
    );

    this.experienceForm.formGroup
      .get('isCurrent')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(isCurrent => {
        this.isCurrentJob.set(Boolean(isCurrent));
        if (isCurrent) {
          this.experienceForm.formGroup.get('endDate')?.setValue(null);
        }
      });
  }

  protected chooseFresher(isFresher: boolean): void {
    this.isFresher.set(isFresher);
    this.stepError.set(null);
  }

  protected onSave(): void {
    const isFresher = this.isFresher();
    if (isFresher === null) {
      this.stepError.set(CAREER_PROFILE_MESSAGES.ERROR.FRESHER_REQUIRED);
      return;
    }
    const isEducationValid = this.educationForm.validateAndMarkTouched();
    const isExperienceValid = isFresher || this.checkExperience();
    const skills = this.skills();
    this.stepError.set(
      skills.length ? null : CAREER_PROFILE_MESSAGES.ERROR.SKILLS_REQUIRED
    );
    if (!isEducationValid || !isExperienceValid || !skills.length) {
      return;
    }

    const experienceData = this.experienceForm.getData();
    this.isSaving.set(true);
    this.profileService
      .saveEducationExperience({
        isFresher,
        education: [
          CandidateEducationEntryFormSchema.parse(this.educationForm.getData()),
        ],
        experience: isFresher
          ? []
          : [CandidateExperienceEntryFormSchema.parse(experienceData)],
        totalExperienceYears: isFresher
          ? null
          : Number(experienceData.totalExperienceYears),
        skills,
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
          this.logger.error('Saving education and experience failed', error),
      });
  }

  private skills(): string[] {
    const skills = this.skillsForm.getData().skills ?? [];
    return [...new Set(skills.map(skill => skill.trim()).filter(Boolean))];
  }

  /** The job form, its dates, and a total that covers at least the recent job. */
  private checkExperience(): boolean {
    if (!this.experienceForm.validateAndMarkTouched()) {
      return false;
    }
    const errors = CAREER_PROFILE_MESSAGES.ERROR;
    const { startDate, endDate, isCurrent, totalExperienceYears } =
      this.experienceForm.getData();
    if (!isCurrent && !endDate) {
      this.setControlError('endDate', errors.END_DATE_REQUIRED);
      return false;
    }
    if (!isCurrent && endDate && new Date(endDate) < new Date(startDate)) {
      this.setControlError('endDate', errors.END_BEFORE_START);
      return false;
    }
    const total = Number(totalExperienceYears);
    if (total > CAREER_PROFILE_LIMITS.MAX_TOTAL_EXPERIENCE_YEARS) {
      this.setControlError(
        'totalExperienceYears',
        errors.TOTAL_EXPERIENCE_MAX(
          CAREER_PROFILE_LIMITS.MAX_TOTAL_EXPERIENCE_YEARS
        )
      );
      return false;
    }
    const recentYears = jobYears(
      startDate,
      isCurrent ? null : (endDate ?? null)
    );
    if (total < recentYears) {
      this.setControlError(
        'totalExperienceYears',
        errors.TOTAL_LESS_THAN_JOB(recentYears)
      );
      return false;
    }
    return true;
  }

  private setControlError(controlName: string, message: string): void {
    const control = this.experienceForm.formGroup.get(controlName);
    control?.setErrors({ customMessage: message });
    control?.markAsTouched();
  }
}
