import { inject, Injectable } from '@angular/core';
import { API_ROUTES } from '@core/constants';
import { ApiService, LoggerService } from '@core/services';
import {
  catchError,
  MonoTypeOperatorFunction,
  Observable,
  tap,
  throwError,
} from 'rxjs';
import {
  JobApplicationCancelTestRequestSchema,
  JobApplicationChangeTestResultRequestSchema,
  JobApplicationDecideTestRequestSchema,
  JobApplicationBankSizeResponseSchema,
  JobApplicationSendTestRequestSchema,
  JobApplicationTestListResponseSchema,
  JobApplicationTestMessageResponseSchema,
} from '../schemas/job-application-test.schema';
import {
  IJobApplicationCancelTestRequestDto,
  IJobApplicationChangeTestResultRequestDto,
  IJobApplicationDecideTestRequestDto,
  IJobApplicationBankSizeResponseDto,
  IJobApplicationSendTestRequestDto,
  IJobApplicationTestListResponseDto,
  IJobApplicationTestMessageResponseDto,
} from '../types/job-application-test.dto';

/** HR's side of the MCQ test on an application. */
@Injectable({
  providedIn: 'root',
})
export class JobApplicationTestService {
  private readonly logger = inject(LoggerService);
  private readonly apiService = inject(ApiService);

  getTests(
    applicationId: string
  ): Observable<IJobApplicationTestListResponseDto> {
    return this.apiService
      .getValidated(
        API_ROUTES.RECRUITMENT.JOB_APPLICATION.TESTS(applicationId),
        {
          response: JobApplicationTestListResponseSchema,
        }
      )
      .pipe(
        this.logResult<IJobApplicationTestListResponseDto>(
          'Get Application Tests'
        )
      );
  }

  /** Active questions in the bank: the most a test can ask. */
  getBankSize(): Observable<IJobApplicationBankSizeResponseDto> {
    return this.apiService
      .getValidated(API_ROUTES.RECRUITMENT.MCQ_QUESTION.BANK_SIZE, {
        response: JobApplicationBankSizeResponseSchema,
      })
      .pipe(
        this.logResult<IJobApplicationBankSizeResponseDto>('Get MCQ Bank Size')
      );
  }

  sendTest(
    applicationId: string,
    body: IJobApplicationSendTestRequestDto
  ): Observable<IJobApplicationTestMessageResponseDto> {
    this.logger.logUserAction('Send Application Test Request', {
      applicationId,
    });
    return this.apiService
      .postValidated(
        API_ROUTES.RECRUITMENT.JOB_APPLICATION.SEND_TEST(applicationId),
        {
          request: JobApplicationSendTestRequestSchema,
          response: JobApplicationTestMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IJobApplicationTestMessageResponseDto>(
          'Send Application Test'
        )
      );
  }

  decideTest(
    applicationId: string,
    testId: string,
    body: IJobApplicationDecideTestRequestDto
  ): Observable<IJobApplicationTestMessageResponseDto> {
    this.logger.logUserAction('Decide Application Test Request', {
      applicationId,
      testId,
    });
    return this.apiService
      .patchValidated(
        API_ROUTES.RECRUITMENT.JOB_APPLICATION.DECIDE_TEST(
          applicationId,
          testId
        ),
        {
          request: JobApplicationDecideTestRequestSchema,
          response: JobApplicationTestMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IJobApplicationTestMessageResponseDto>(
          'Decide Application Test'
        )
      );
  }

  cancelTest(
    applicationId: string,
    testId: string,
    body: IJobApplicationCancelTestRequestDto
  ): Observable<IJobApplicationTestMessageResponseDto> {
    this.logger.logUserAction('Cancel Application Test Request', {
      applicationId,
      testId,
    });
    return this.apiService
      .patchValidated(
        API_ROUTES.RECRUITMENT.JOB_APPLICATION.CANCEL_TEST(
          applicationId,
          testId
        ),
        {
          request: JobApplicationCancelTestRequestSchema,
          response: JobApplicationTestMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IJobApplicationTestMessageResponseDto>(
          'Cancel Application Test'
        )
      );
  }

  /** Correct a pass or fail given by mistake. */
  changeResult(
    applicationId: string,
    testId: string,
    body: IJobApplicationChangeTestResultRequestDto
  ): Observable<IJobApplicationTestMessageResponseDto> {
    this.logger.logUserAction('Change Test Result Request', {
      applicationId,
      testId,
    });
    return this.apiService
      .patchValidated(
        API_ROUTES.RECRUITMENT.JOB_APPLICATION.CHANGE_TEST_RESULT(
          applicationId,
          testId
        ),
        {
          request: JobApplicationChangeTestResultRequestSchema,
          response: JobApplicationTestMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IJobApplicationTestMessageResponseDto>(
          'Change Test Result'
        )
      );
  }

  private logResult<T>(action: string): MonoTypeOperatorFunction<T> {
    return source =>
      source.pipe(
        tap(response =>
          this.logger.logUserAction(`${action} Response`, response)
        ),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(`${action} Error`, error);
          } else {
            this.logger.logUserAction(`${action} Error`, error);
          }
          return throwError(() => error);
        })
      );
  }
}
