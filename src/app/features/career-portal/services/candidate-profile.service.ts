import { computed, inject, Injectable, signal } from '@angular/core';
import {
  catchError,
  from,
  map,
  Observable,
  of,
  shareReplay,
  switchMap,
  tap,
} from 'rxjs';
import { ApiService } from '@core/services';
import { API_ROUTES } from '@core/constants';
import {
  CandidateBankRequestSchema,
  CandidateDocumentUploadRequestSchema,
  CandidateDocumentUrlResponseSchema,
  CandidateEducationExperienceRequestSchema,
  CandidateIdentityRequestSchema,
  CandidatePersonalRequestSchema,
  CandidateProfileOptionsResponseSchema,
  CandidateProfileResponseSchema,
  CandidateSalaryNoticeRequestSchema,
} from '@features/recruitment-shared/schemas/candidate-profile.schema';
import {
  ICandidateBankFormDto,
  ICandidateDocumentDto,
  ICandidateDocumentUrlDto,
  ICandidateEducationExperienceRequestDto,
  ICandidateIdentityFormDto,
  ICandidatePersonalFormDto,
  ICandidateProfileDto,
  ICandidateProfileOptionsDto,
  ICandidateSalaryNoticeFormDto,
} from '../types/candidate-profile.dto';
import { ECandidateDocumentType } from '@features/recruitment-shared/types/candidate-profile.enum';
import { ICandidateProfileState } from '../types/candidate.interface';
import { CandidateSessionService } from './candidate-session.service';

/**
 * The signed-in candidate's profile, shared by the home, apply and profile pages.
 * Every save answers with the whole profile, so the completion stays in step.
 */
@Injectable({ providedIn: 'root' })
export class CandidateProfileService {
  private readonly apiService = inject(ApiService);
  private readonly session = inject(CandidateSessionService);

  /** Kept with the candidate it belongs to, so another sign-in never sees it. */
  private readonly state = signal<ICandidateProfileState | null>(null);
  private options$: Observable<ICandidateProfileOptionsDto> | null = null;

  readonly profile = computed(() => {
    const state = this.state();
    return state && state.candidateId === this.session.candidate()?.id
      ? state.profile
      : null;
  });
  readonly completion = computed(() => this.profile()?.completion ?? null);
  readonly percent = computed(() => this.completion()?.percent ?? 0);
  readonly isComplete = computed(() => this.completion()?.isComplete ?? false);
  readonly isFresher = computed(
    () => this.profile()?.educationExperience.isFresher ?? null
  );
  /** Fresher or experienced is answered; salary and documents depend on it. */
  readonly isCareerKnown = computed(() => this.isFresher() !== null);

  load(): Observable<ICandidateProfileDto> {
    return this.apiService
      .getValidated(API_ROUTES.CAREER.PROFILE.GET, {
        response: CandidateProfileResponseSchema,
      })
      .pipe(tap(profile => this.store(profile)));
  }

  /** Degrees, notice periods and document rules; fetched once per visit. */
  getOptions(): Observable<ICandidateProfileOptionsDto> {
    this.options$ ??= this.apiService
      .getValidated(API_ROUTES.CAREER.PROFILE.OPTIONS, {
        response: CandidateProfileOptionsResponseSchema,
      })
      .pipe(shareReplay({ bufferSize: 1, refCount: false }));
    return this.options$;
  }

  savePersonal(
    formData: ICandidatePersonalFormDto
  ): Observable<ICandidateProfileDto> {
    return this.apiService
      .putValidated(
        API_ROUTES.CAREER.PROFILE.PERSONAL,
        {
          request: CandidatePersonalRequestSchema,
          response: CandidateProfileResponseSchema,
        },
        formData
      )
      .pipe(tap(profile => this.store(profile)));
  }

  saveEducationExperience(
    body: ICandidateEducationExperienceRequestDto
  ): Observable<ICandidateProfileDto> {
    return this.apiService
      .putValidated(
        API_ROUTES.CAREER.PROFILE.EDUCATION_EXPERIENCE,
        {
          request: CandidateEducationExperienceRequestSchema,
          response: CandidateProfileResponseSchema,
        },
        body
      )
      .pipe(tap(profile => this.store(profile)));
  }

  saveSalaryNotice(
    formData: ICandidateSalaryNoticeFormDto
  ): Observable<ICandidateProfileDto> {
    return this.apiService
      .putValidated(
        API_ROUTES.CAREER.PROFILE.SALARY_NOTICE,
        {
          request: CandidateSalaryNoticeRequestSchema,
          response: CandidateProfileResponseSchema,
        },
        formData
      )
      .pipe(tap(profile => this.store(profile)));
  }

  saveIdentity(
    formData: ICandidateIdentityFormDto
  ): Observable<ICandidateProfileDto> {
    return this.apiService
      .putValidated(
        API_ROUTES.CAREER.PROFILE.IDENTITY,
        {
          request: CandidateIdentityRequestSchema,
          response: CandidateProfileResponseSchema,
        },
        formData
      )
      .pipe(tap(profile => this.store(profile)));
  }

  saveBank(formData: ICandidateBankFormDto): Observable<ICandidateProfileDto> {
    return this.apiService
      .putValidated(
        API_ROUTES.CAREER.PROFILE.BANK,
        {
          request: CandidateBankRequestSchema,
          response: CandidateProfileResponseSchema,
        },
        formData
      )
      .pipe(tap(profile => this.store(profile)));
  }

  uploadDocument(
    type: ECandidateDocumentType,
    file: File
  ): Observable<ICandidateProfileDto> {
    return this.apiService
      .postValidated(
        API_ROUTES.CAREER.PROFILE.DOCUMENTS,
        {
          request: CandidateDocumentUploadRequestSchema,
          response: CandidateProfileResponseSchema,
        },
        { type, file },
        { multipart: true }
      )
      .pipe(tap(profile => this.store(profile)));
  }

  deleteDocument(documentId: string): Observable<ICandidateProfileDto> {
    return this.apiService
      .deleteValidated(API_ROUTES.CAREER.PROFILE.DOCUMENT(documentId), {
        response: CandidateProfileResponseSchema,
      })
      .pipe(tap(profile => this.store(profile)));
  }

  /** A short-lived link to one of the candidate's files. */
  getDocumentUrl(documentId: string): Observable<ICandidateDocumentUrlDto> {
    return this.apiService.getValidated(
      API_ROUTES.CAREER.PROFILE.DOCUMENT_URL(documentId),
      { response: CandidateDocumentUrlResponseSchema }
    );
  }

  /** A saved file as a File, for the upload field to show; null if it cannot be fetched. */
  loadDocumentFile(document: ICandidateDocumentDto): Observable<File | null> {
    return this.getDocumentUrl(document.id).pipe(
      switchMap(({ url }) =>
        from(
          fetch(url).then(response => {
            if (!response.ok) {
              throw new Error(`File fetch failed: ${response.status}`);
            }
            return response.blob();
          })
        )
      ),
      map(
        blob => new File([blob], document.fileName, { type: document.mimeType })
      ),
      catchError(() => of(null))
    );
  }

  private store(profile: ICandidateProfileDto): void {
    const candidateId = this.session.candidate()?.id;
    if (candidateId) {
      this.state.set({ candidateId, profile });
    }
  }
}
