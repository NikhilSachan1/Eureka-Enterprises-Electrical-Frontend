import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, switchMap, tap } from 'rxjs';
import { ApiService } from '@core/services';
import { API_ROUTES } from '@core/constants';
import {
  CandidateApplicationListResponseSchema,
  CandidateApplyRequestSchema,
  CandidateApplyResponseSchema,
  CandidateWithdrawResponseSchema,
} from '../schemas';
import {
  ICandidateApplicationDto,
  ICandidateApplicationListDto,
  ICandidateApplicationSummaryDto,
  ICandidateApplyRequestDto,
} from '../types/candidate-application.dto';
import { ICareerApplicationState } from '../types/candidate.interface';
import { CandidateSessionService } from './candidate-session.service';

/**
 * The signed-in candidate's applications, shared by the home, apply and My applications pages.
 * Applying and withdrawing reload the list, so the counts stay in step.
 */
@Injectable({ providedIn: 'root' })
export class CandidateApplicationService {
  private readonly apiService = inject(ApiService);
  private readonly session = inject(CandidateSessionService);

  private readonly state = signal<ICareerApplicationState | null>(null);

  readonly list = computed<ICandidateApplicationListDto | null>(() => {
    const state = this.state();
    return state && state.candidateId === this.session.candidate()?.id
      ? state.list
      : null;
  });
  readonly applications = computed<ICandidateApplicationDto[]>(
    () => this.list()?.records ?? []
  );
  readonly summary = computed<ICandidateApplicationSummaryDto | null>(
    () => this.list()?.summary ?? null
  );

  load(): Observable<ICandidateApplicationListDto> {
    return this.apiService
      .getValidated(API_ROUTES.CAREER.APPLICATIONS.LIST, {
        response: CandidateApplicationListResponseSchema,
      })
      .pipe(tap(list => this.store(list)));
  }

  /** The application for this job, if the candidate has one. */
  findForJob(jobId: string): ICandidateApplicationDto | null {
    return (
      this.applications().find(application => application.job.id === jobId) ??
      null
    );
  }

  apply(jobOpeningId: string): Observable<ICandidateApplicationListDto> {
    const body: ICandidateApplyRequestDto = { jobOpeningId };
    return this.apiService
      .postValidated(
        API_ROUTES.CAREER.APPLICATIONS.APPLY,
        {
          request: CandidateApplyRequestSchema,
          response: CandidateApplyResponseSchema,
        },
        body
      )
      .pipe(switchMap(() => this.load()));
  }

  withdraw(applicationId: string): Observable<ICandidateApplicationListDto> {
    return this.apiService
      .patchValidated(
        API_ROUTES.CAREER.APPLICATIONS.WITHDRAW(applicationId),
        { response: CandidateWithdrawResponseSchema },
        {}
      )
      .pipe(switchMap(() => this.load()));
  }

  private store(list: ICandidateApplicationListDto): void {
    const candidateId = this.session.candidate()?.id;
    if (candidateId) {
      this.state.set({ candidateId, list });
    }
  }
}
