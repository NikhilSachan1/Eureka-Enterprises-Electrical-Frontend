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
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import {
  concatMap,
  defaultIfEmpty,
  finalize,
  forkJoin,
  from,
  last,
  map,
  Observable,
  of,
  switchMap,
  tap,
} from 'rxjs';
import { LoggerService } from '@core/services';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { FormService, NotificationService } from '@shared/services';
import { IEnhancedForm } from '@shared/types';
import { buildCandidateDocumentsFormConfig } from '../../config';
import {
  CAREER_DOCUMENT_FIELDS,
  CAREER_DOCUMENT_SECTIONS,
  CAREER_EXPERIENCED_ONLY_FIELDS,
  CAREER_PROFILE_MESSAGES,
} from '../../constants';
import { CandidateProfileService } from '../../services/candidate-profile.service';
import {
  ICandidateDocumentDto,
  ICandidateDocumentsFormDto,
  ICandidateProfileDto,
  ICandidateProfileOptionsDto,
} from '../../types/candidate-profile.dto';
import {
  ECandidateDocumentType,
  ECandidateProfileSection,
} from '@features/recruitment-shared/types/candidate-profile.enum';
import {
  toDocumentsFormValues,
  toIdentityRequest,
} from '../../utils/candidate-profile.util';
import {
  ICareerDocumentFile,
  ICareerDocumentFiles,
} from '../../types/candidate.interface';

/**
 * Profile step: every file and number add-employee asks for (Aadhaar, PAN, degree, ...),
 * the resume and, for experienced people, salary proof. Uses the ERP's own upload field;
 * one Save sends the numbers, then removes and uploads files to match the form.
 */
@Component({
  selector: 'app-profile-documents-step',
  imports: [ReactiveFormsModule, InputFieldComponent],
  templateUrl: './profile-documents-step.component.html',
  styleUrl: './profile-documents-step.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileDocumentsStepComponent implements OnInit {
  private readonly formService = inject(FormService);
  private readonly profileService = inject(CandidateProfileService);
  private readonly notificationService = inject(NotificationService);
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);

  readonly profile = input.required<ICandidateProfileDto>();
  readonly options = input.required<ICandidateProfileOptionsDto>();
  readonly saved = output();

  protected form: IEnhancedForm<ICandidateDocumentsFormDto> | null = null;
  protected readonly isLoadingFiles = signal(true);
  protected readonly isSaving = signal(false);

  protected readonly isFresher = computed(
    () => this.profile().educationExperience.isFresher === true
  );
  /** Sections with the fields this candidate is asked for. */
  protected readonly sections = computed(() =>
    CAREER_DOCUMENT_SECTIONS.map(section => ({
      ...section,
      cells: section.cells.filter(
        cell =>
          !this.isFresher() ||
          !cell.some(field => CAREER_EXPERIENCED_ONLY_FIELDS.includes(field))
      ),
    })).filter(section => section.cells.length > 0)
  );
  protected readonly isDone = computed(
    () =>
      this.profile().completion.sections.find(
        item => item.section === ECandidateProfileSection.DOCUMENTS
      )?.isDone ?? false
  );

  /** Files shown in the form that are already saved, with their document id. */
  private readonly savedFiles = new Map<File, string>();

  ngOnInit(): void {
    this.loadSavedFiles()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(files => {
        this.form = this.formService.createForm<ICandidateDocumentsFormDto>(
          buildCandidateDocumentsFormConfig(
            this.options().documentRules,
            this.isFresher()
          ),
          {
            destroyRef: this.destroyRef,
            defaultValues: toDocumentsFormValues(
              this.profile().identity,
              files
            ),
          }
        );
        this.isLoadingFiles.set(false);
      });
  }

  protected onSave(): void {
    const { form } = this;
    if (!form) {
      return;
    }
    const isFormValid = form.validateAndMarkTouched();
    const hasNumbers = this.checkNumbersForFiles(form);
    if (!isFormValid || !hasNumbers) {
      return;
    }
    const values = form.getData();
    const kept = new Set(this.formFiles(values).map(({ file }) => file));
    const removals = [...this.savedFiles].filter(([file]) => !kept.has(file));
    const uploads = this.formFiles(values).filter(
      ({ file }) => !this.savedFiles.has(file)
    );

    this.isSaving.set(true);
    this.profileService
      .saveIdentity(toIdentityRequest(values))
      .pipe(
        switchMap(profile =>
          from(removals).pipe(
            concatMap(([file, documentId]) =>
              this.profileService
                .deleteDocument(documentId)
                .pipe(tap(() => this.savedFiles.delete(file)))
            ),
            defaultIfEmpty(profile),
            last()
          )
        ),
        switchMap(profile =>
          from(uploads).pipe(
            concatMap(({ type, file }) =>
              this.profileService
                .uploadDocument(type, file)
                .pipe(tap(updated => this.rememberUpload(type, file, updated)))
            ),
            defaultIfEmpty(profile),
            last()
          )
        ),
        finalize(() => this.isSaving.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: profile => {
          this.notificationService.success(
            CAREER_PROFILE_MESSAGES.SUCCESS.SAVED
          );
          if (profile.completion.isComplete) {
            this.saved.emit();
          }
        },
        error: error => this.logger.error('Saving documents failed', error),
      });
  }

  /** Saved files as File objects, grouped by form field, so the upload field shows them. */
  private loadSavedFiles(): Observable<ICareerDocumentFiles> {
    const documents = this.profile().documents.filter(
      document => CAREER_DOCUMENT_FIELDS[document.type]
    );
    if (!documents.length) {
      return of({});
    }
    return forkJoin(
      documents.map(document =>
        this.profileService
          .loadDocumentFile(document)
          .pipe(map(file => ({ document, file })))
      )
    ).pipe(
      map(loaded => {
        const files: ICareerDocumentFiles = {};
        let hasFailed = false;
        for (const { document, file } of loaded) {
          const field = CAREER_DOCUMENT_FIELDS[document.type];
          if (file && field) {
            this.savedFiles.set(file, document.id);
            files[field] = [...(files[field] ?? []), file];
          } else {
            hasFailed = true;
          }
        }
        if (hasFailed) {
          this.notificationService.warning(
            CAREER_PROFILE_MESSAGES.ERROR.FILES_LOAD_FAILED
          );
        }
        return files;
      })
    );
  }

  /** Every file in the form with its document type. */
  private formFiles(values: ICandidateDocumentsFormDto): ICareerDocumentFile[] {
    return Object.entries(CAREER_DOCUMENT_FIELDS).flatMap(([type, field]) =>
      (values[field] ?? []).map(file => ({
        type: type as ECandidateDocumentType,
        file,
      }))
    );
  }

  /** Ties an uploaded file to its new document, so the next save keeps it. */
  private rememberUpload(
    type: ECandidateDocumentType,
    file: File,
    profile: ICandidateProfileDto
  ): void {
    const savedIds = new Set(profile.documents.map(document => document.id));
    // A one-file slot replaces its old document on upload.
    for (const [savedFile, documentId] of this.savedFiles) {
      if (!savedIds.has(documentId)) {
        this.savedFiles.delete(savedFile);
      }
    }
    const knownIds = new Set(this.savedFiles.values());
    const created = profile.documents.find(
      (document: ICandidateDocumentDto) =>
        document.type === type && !knownIds.has(document.id)
    );
    if (created) {
      this.savedFiles.set(file, created.id);
    }
  }

  /** A card that is added needs its number (the other way round is a field rule). */
  private checkNumbersForFiles(
    form: IEnhancedForm<ICandidateDocumentsFormDto>
  ): boolean {
    let isValid = true;
    const pairedRules = this.options().documentRules.filter(
      rule => rule.numberField && CAREER_DOCUMENT_FIELDS[rule.type]
    );
    for (const rule of pairedRules) {
      const field = CAREER_DOCUMENT_FIELDS[rule.type] ?? '';
      const files = form.formGroup.get(field)?.value as File[] | null;
      const numberControl = form.formGroup.get(rule.numberField ?? '');
      if (files?.length && !numberControl?.value) {
        numberControl?.setErrors({
          customMessage: CAREER_PROFILE_MESSAGES.ERROR.NUMBER_FOR_FILE,
        });
        numberControl?.markAsTouched();
        isValid = false;
      }
    }
    return isValid;
  }
}
