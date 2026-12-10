import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services';
import { API_ROUTES } from '@core/constants';
import {
  CandidateTestAnswersRequestSchema,
  CandidateTestAnswersResponseSchema,
  CandidateTestAwayResponseSchema,
  CandidateTestViewSchema,
} from '../schemas';
import {
  ICandidateTestAnswersRequestDto,
  ICandidateTestAnswersResponseDto,
  ICandidateTestAwayResponseDto,
  ICandidateTestViewDto,
} from '../types/candidate-test.dto';

/** The candidate's MCQ test: read, start, save answers, submit. */
@Injectable({ providedIn: 'root' })
export class CandidateTestService {
  private readonly apiService = inject(ApiService);

  get(testId: string): Observable<ICandidateTestViewDto> {
    return this.apiService.getValidated(API_ROUTES.CAREER.TESTS.GET(testId), {
      response: CandidateTestViewSchema,
    });
  }

  start(testId: string): Observable<ICandidateTestViewDto> {
    return this.apiService.postValidated(
      API_ROUTES.CAREER.TESTS.START(testId),
      { response: CandidateTestViewSchema },
      {}
    );
  }

  /** Silent: the page shows its own message, and saving runs in the background. */
  saveAnswers(
    testId: string,
    body: ICandidateTestAnswersRequestDto
  ): Observable<ICandidateTestAnswersResponseDto> {
    return this.apiService.putValidated(
      API_ROUTES.CAREER.TESTS.ANSWERS(testId),
      {
        request: CandidateTestAnswersRequestSchema,
        response: CandidateTestAnswersResponseSchema,
      },
      body,
      { silent: true }
    );
  }

  /** Silent: the page shows its own warning. HR sees the count. */
  recordAway(testId: string): Observable<ICandidateTestAwayResponseDto> {
    return this.apiService.postValidated(
      API_ROUTES.CAREER.TESTS.AWAY(testId),
      { response: CandidateTestAwayResponseSchema },
      {},
      { silent: true }
    );
  }

  submit(
    testId: string,
    body: ICandidateTestAnswersRequestDto
  ): Observable<ICandidateTestViewDto> {
    return this.apiService.postValidated(
      API_ROUTES.CAREER.TESTS.SUBMIT(testId),
      {
        request: CandidateTestAnswersRequestSchema,
        response: CandidateTestViewSchema,
      },
      body
    );
  }
}
