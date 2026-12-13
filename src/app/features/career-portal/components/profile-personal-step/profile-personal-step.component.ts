import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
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
import { IEnhancedForm, IInputFieldsConfig } from '@shared/types';
import { buildCandidatePersonalFormConfig } from '../../config';
import { CAREER_BYTES_PER_MB, CAREER_PROFILE_MESSAGES } from '../../constants';
import { CandidateProfileService } from '../../services/candidate-profile.service';
import { CandidateSessionService } from '../../services/candidate-session.service';
import {
  ICandidatePersonalFormDto,
  ICandidateProfileDto,
  ICandidateProfileOptionsDto,
} from '../../types/candidate-profile.dto';
import { ECandidateDocumentType } from '@features/recruitment-shared/types/candidate-profile.enum';
import {
  fileProblem,
  toCityOptions,
  toPersonalFormValues,
  toStateOptions,
} from '../../utils/candidate-profile.util';

/** Profile step: photo, family, blood group, emergency contact and address, as for an employee. */
@Component({
  selector: 'app-profile-personal-step',
  imports: [ReactiveFormsModule, InputFieldComponent],
  templateUrl: './profile-personal-step.component.html',
  styleUrl: './profile-personal-step.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePersonalStepComponent implements OnInit {
  private readonly formService = inject(FormService);
  private readonly profileService = inject(CandidateProfileService);
  private readonly session = inject(CandidateSessionService);
  private readonly notificationService = inject(NotificationService);
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);

  readonly profile = input.required<ICandidateProfileDto>();
  readonly options = input.required<ICandidateProfileOptionsDto>();
  readonly saved = output();

  protected form!: IEnhancedForm<ICandidatePersonalFormDto>;
  protected readonly isSaving = signal(false);
  protected readonly isUploadingPhoto = signal(false);
  protected readonly photoUrl = signal<string | null>(null);
  protected readonly photoError = signal<string | null>(null);
  private readonly selectedState = signal<string | null>(null);

  protected readonly photoRule = computed(
    () =>
      this.options().documentRules.find(
        rule => rule.type === ECandidateDocumentType.PROFILE_PICTURE
      ) ?? null
  );
  protected readonly photo = computed(
    () =>
      this.profile().documents.find(
        document => document.type === ECandidateDocumentType.PROFILE_PICTURE
      ) ?? null
  );
  protected readonly photoAccept = computed(
    () => this.photoRule()?.mimeTypes.join(',') ?? 'image/*'
  );
  /** City suggestions follow the chosen state. */
  protected readonly cityConfig = computed<IInputFieldsConfig>(() => {
    const base = this.form.fieldConfigs.city;
    return {
      ...base,
      autocompleteConfig: {
        ...base.autocompleteConfig,
        optionsDropdown: toCityOptions(
          this.options().locations,
          this.selectedState()
        ),
      },
    } as IInputFieldsConfig;
  });

  constructor() {
    // A new photo id means a new upload: fetch a fresh link to show it.
    let shownPhotoId: string | null = null;
    effect(() => {
      const photo = this.photo();
      if (!photo) {
        shownPhotoId = null;
        this.photoUrl.set(null);
        return;
      }
      if (photo.id !== shownPhotoId) {
        shownPhotoId = photo.id;
        this.loadPhotoUrl(photo.id);
      }
    });
  }

  ngOnInit(): void {
    const options = this.options();
    const saved = this.profile().personal;
    this.form = this.formService.createForm<ICandidatePersonalFormDto>(
      buildCandidatePersonalFormConfig(
        options.genders,
        options.bloodGroups,
        toStateOptions(options.locations)
      ),
      {
        destroyRef: this.destroyRef,
        defaultValues: toPersonalFormValues(saved),
      }
    );
    this.selectedState.set(saved.state);

    this.form.formGroup
      .get('state')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((state: string | null) => {
        this.selectedState.set(state);
        // A city from another state no longer fits.
        const city = this.form.formGroup.get('city');
        const cities = toCityOptions(this.options().locations, state);
        if (
          city?.value &&
          !cities.some(option => option.value === city.value)
        ) {
          city.setValue(null);
        }
      });
  }

  protected onPhotoChosen(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const file = inputElement.files?.[0];
    inputElement.value = '';
    const rule = this.photoRule();
    if (!file || !rule) {
      return;
    }
    const problem = fileProblem(file, rule);
    if (problem) {
      this.notificationService.error(
        problem === 'type'
          ? CAREER_PROFILE_MESSAGES.ERROR.FILE_TYPE(rule.label)
          : CAREER_PROFILE_MESSAGES.ERROR.FILE_SIZE(
              rule.label,
              rule.maxSizeBytes / CAREER_BYTES_PER_MB
            )
      );
      return;
    }
    this.isUploadingPhoto.set(true);
    this.profileService
      .uploadDocument(rule.type, file)
      .pipe(
        finalize(() => this.isUploadingPhoto.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.photoError.set(null);
          this.notificationService.success(
            CAREER_PROFILE_MESSAGES.SUCCESS.PHOTO_UPLOADED
          );
        },
        error: error =>
          this.logger.error('Profile picture upload failed', error),
      });
  }

  protected onSave(): void {
    const isFormValid = this.form.validateAndMarkTouched();
    const hasPhoto = this.photo() !== null;
    this.photoError.set(
      hasPhoto ? null : CAREER_PROFILE_MESSAGES.ERROR.PHOTO_REQUIRED
    );
    if (!isFormValid || !hasPhoto || !this.checkEmergencyNumber()) {
      return;
    }
    const formData = this.form.getData();
    this.isSaving.set(true);
    this.profileService
      .savePersonal(formData)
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
          this.logger.error('Saving personal details failed', error),
      });
  }

  /** The emergency contact must be someone else. */
  private checkEmergencyNumber(): boolean {
    const control = this.form.formGroup.get('emergencyContactNumber');
    if (control?.value !== this.session.candidate()?.phone) {
      return true;
    }
    control?.setErrors({
      customMessage: CAREER_PROFILE_MESSAGES.ERROR.SAME_AS_OWN_NUMBER,
    });
    control?.markAsTouched();
    return false;
  }

  private loadPhotoUrl(documentId: string): void {
    this.profileService
      .getDocumentUrl(documentId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ url }) => this.photoUrl.set(url),
        error: error => this.logger.warn('Could not load the photo', error),
      });
  }
}
