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
  JobApplicationChangeStatusRequestSchema,
  JobApplicationChangeStatusResponseSchema,
  JobApplicationReopenRequestSchema,
  JobApplicationReopenResponseSchema,
  JobApplicationDetailResponseSchema,
  JobApplicationDocumentUrlResponseSchema,
  JobApplicationGetRequestSchema,
  JobApplicationGetResponseSchema,
  JobApplicationJobOptionsResponseSchema,
  JobApplicationSkipRequestSchema,
  JobApplicationSkipResponseSchema,
} from '../schemas/job-application.schema';
import {
  IJobApplicationChangeStatusRequestDto,
  IJobApplicationChangeStatusResponseDto,
  IJobApplicationReopenRequestDto,
  IJobApplicationReopenResponseDto,
  IJobApplicationDetailResponseDto,
  IJobApplicationDocumentUrlResponseDto,
  IJobApplicationGetFormDto,
  IJobApplicationGetResponseDto,
  IJobApplicationJobOptionsResponseDto,
  IJobApplicationSkipRequestDto,
  IJobApplicationSkipResponseDto,
} from '../types/job-application.dto';

@Injectable({
  providedIn: 'root',
})
export class JobApplicationService {
  private readonly logger = inject(LoggerService);
  private readonly apiService = inject(ApiService);

  getJobApplicationList(
    params?: IJobApplicationGetFormDto
  ): Observable<IJobApplicationGetResponseDto> {
    return this.apiService
      .getValidated(
        API_ROUTES.RECRUITMENT.JOB_APPLICATION.LIST,
        {
          request: JobApplicationGetRequestSchema,
          response: JobApplicationGetResponseSchema,
        },
        params
      )
      .pipe(
        this.logResult<IJobApplicationGetResponseDto>(
          'Get Job Application List'
        )
      );
  }

  getJobOptions(): Observable<IJobApplicationJobOptionsResponseDto> {
    return this.apiService
      .getValidated(API_ROUTES.RECRUITMENT.JOB_APPLICATION.JOB_OPTIONS, {
        response: JobApplicationJobOptionsResponseSchema,
      })
      .pipe(
        this.logResult<IJobApplicationJobOptionsResponseDto>(
          'Get Job Application Job Options'
        )
      );
  }

  getJobApplicationById(
    applicationId: string
  ): Observable<IJobApplicationDetailResponseDto> {
    return this.apiService
      .getValidated(
        API_ROUTES.RECRUITMENT.JOB_APPLICATION.GET_BY_ID(applicationId),
        { response: JobApplicationDetailResponseSchema }
      )
      .pipe(
        this.logResult<IJobApplicationDetailResponseDto>('Get Job Application')
      );
  }

  getDocumentUrl(
    applicationId: string,
    documentId: string
  ): Observable<IJobApplicationDocumentUrlResponseDto> {
    return this.apiService
      .getValidated(
        API_ROUTES.RECRUITMENT.JOB_APPLICATION.DOCUMENT_URL(
          applicationId,
          documentId
        ),
        { response: JobApplicationDocumentUrlResponseSchema }
      )
      .pipe(
        this.logResult<IJobApplicationDocumentUrlResponseDto>(
          'Get Job Application Document'
        )
      );
  }

  changeStatus(
    body: IJobApplicationChangeStatusRequestDto,
    applicationId: string
  ): Observable<IJobApplicationChangeStatusResponseDto> {
    this.logger.logUserAction('Change Job Application Status Request', {
      applicationId,
    });
    return this.apiService
      .patchValidated(
        API_ROUTES.RECRUITMENT.JOB_APPLICATION.CHANGE_STATUS(applicationId),
        {
          request: JobApplicationChangeStatusRequestSchema,
          response: JobApplicationChangeStatusResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IJobApplicationChangeStatusResponseDto>(
          'Change Job Application Status'
        )
      );
  }

  /** Undo a rejection: back to the stage it was rejected from. */
  reopen(
    applicationId: string,
    body: IJobApplicationReopenRequestDto
  ): Observable<IJobApplicationReopenResponseDto> {
    this.logger.logUserAction('Reopen Job Application Request', {
      applicationId,
    });
    return this.apiService
      .patchValidated(
        API_ROUTES.RECRUITMENT.JOB_APPLICATION.REOPEN(applicationId),
        {
          request: JobApplicationReopenRequestSchema,
          response: JobApplicationReopenResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IJobApplicationReopenResponseDto>(
          'Reopen Job Application'
        )
      );
  }

  /** Skip the MCQ test or the interviews, with a reason. */
  skip(
    applicationId: string,
    body: IJobApplicationSkipRequestDto
  ): Observable<IJobApplicationSkipResponseDto> {
    this.logger.logUserAction('Skip Job Application Stage Request', {
      applicationId,
      stage: body.stage,
    });
    return this.apiService
      .patchValidated(
        API_ROUTES.RECRUITMENT.JOB_APPLICATION.SKIP(applicationId),
        {
          request: JobApplicationSkipRequestSchema,
          response: JobApplicationSkipResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IJobApplicationSkipResponseDto>(
          'Skip Job Application Stage'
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
