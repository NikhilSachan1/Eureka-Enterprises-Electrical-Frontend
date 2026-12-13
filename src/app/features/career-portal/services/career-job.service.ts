import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services';
import { API_ROUTES } from '@core/constants';
import {
  CareerJobListRequestSchema,
  CareerJobListResponseSchema,
  CareerJobResponseSchema,
} from '../schemas';
import {
  ICareerJobListResponseDto,
  ICareerJobResponseDto,
} from '../types/candidate-auth.dto';

@Injectable({ providedIn: 'root' })
export class CareerJobService {
  private readonly apiService = inject(ApiService);

  /** An open job from the public careers API (404 once it closes). */
  getJob(jobId: string): Observable<ICareerJobResponseDto> {
    return this.apiService.getValidated(API_ROUTES.CAREER.PUBLIC_JOB(jobId), {
      response: CareerJobResponseSchema,
    });
  }

  /** The newest open jobs, for the home page. */
  getLatestJobs(pageSize: number): Observable<ICareerJobListResponseDto> {
    return this.apiService.getValidated(
      API_ROUTES.CAREER.PUBLIC_JOBS,
      {
        request: CareerJobListRequestSchema,
        response: CareerJobListResponseSchema,
      },
      { page: 1, pageSize }
    );
  }
}
