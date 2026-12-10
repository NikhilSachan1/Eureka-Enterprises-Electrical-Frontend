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
  JobApplicationCancelInterviewRequestSchema,
  JobApplicationChangeInterviewResultRequestSchema,
  JobApplicationInterviewFeedbackRequestSchema,
  JobApplicationInterviewListResponseSchema,
  JobApplicationInterviewMessageResponseSchema,
  JobApplicationInterviewResultRequestSchema,
  JobApplicationRescheduleInterviewRequestSchema,
  JobApplicationScheduleInterviewRequestSchema,
} from '../schemas/job-application-interview.schema';
import {
  IJobApplicationCancelInterviewRequestDto,
  IJobApplicationChangeInterviewResultRequestDto,
  IJobApplicationInterviewFeedbackRequestDto,
  IJobApplicationInterviewListResponseDto,
  IJobApplicationInterviewMessageResponseDto,
  IJobApplicationInterviewResultRequestDto,
  IJobApplicationRescheduleInterviewRequestDto,
  IJobApplicationScheduleInterviewRequestDto,
} from '../types/job-application-interview.dto';

/** HR's side of the interview rounds on an application. */
@Injectable({
  providedIn: 'root',
})
export class JobApplicationInterviewService {
  private readonly logger = inject(LoggerService);
  private readonly apiService = inject(ApiService);
  private readonly routes = API_ROUTES.RECRUITMENT.JOB_APPLICATION;

  getInterviews(
    applicationId: string
  ): Observable<IJobApplicationInterviewListResponseDto> {
    return this.apiService
      .getValidated(this.routes.INTERVIEWS(applicationId), {
        response: JobApplicationInterviewListResponseSchema,
      })
      .pipe(
        this.logResult<IJobApplicationInterviewListResponseDto>(
          'Get Application Interviews'
        )
      );
  }

  schedule(
    applicationId: string,
    body: IJobApplicationScheduleInterviewRequestDto
  ): Observable<IJobApplicationInterviewMessageResponseDto> {
    this.logger.logUserAction('Schedule Interview Request', { applicationId });
    return this.apiService
      .postValidated(
        this.routes.INTERVIEWS(applicationId),
        {
          request: JobApplicationScheduleInterviewRequestSchema,
          response: JobApplicationInterviewMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IJobApplicationInterviewMessageResponseDto>(
          'Schedule Interview'
        )
      );
  }

  reschedule(
    applicationId: string,
    interviewId: string,
    body: IJobApplicationRescheduleInterviewRequestDto
  ): Observable<IJobApplicationInterviewMessageResponseDto> {
    this.logger.logUserAction('Reschedule Interview Request', {
      applicationId,
      interviewId,
    });
    return this.apiService
      .patchValidated(
        this.routes.RESCHEDULE_INTERVIEW(applicationId, interviewId),
        {
          request: JobApplicationRescheduleInterviewRequestSchema,
          response: JobApplicationInterviewMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IJobApplicationInterviewMessageResponseDto>(
          'Reschedule Interview'
        )
      );
  }

  cancel(
    applicationId: string,
    interviewId: string,
    body: IJobApplicationCancelInterviewRequestDto
  ): Observable<IJobApplicationInterviewMessageResponseDto> {
    this.logger.logUserAction('Cancel Interview Request', {
      applicationId,
      interviewId,
    });
    return this.apiService
      .patchValidated(
        this.routes.CANCEL_INTERVIEW(applicationId, interviewId),
        {
          request: JobApplicationCancelInterviewRequestSchema,
          response: JobApplicationInterviewMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IJobApplicationInterviewMessageResponseDto>(
          'Cancel Interview'
        )
      );
  }

  saveFeedback(
    applicationId: string,
    interviewId: string,
    body: IJobApplicationInterviewFeedbackRequestDto
  ): Observable<IJobApplicationInterviewMessageResponseDto> {
    this.logger.logUserAction('Interview Feedback Request', {
      applicationId,
      interviewId,
    });
    return this.apiService
      .patchValidated(
        this.routes.INTERVIEW_FEEDBACK(applicationId, interviewId),
        {
          request: JobApplicationInterviewFeedbackRequestSchema,
          response: JobApplicationInterviewMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IJobApplicationInterviewMessageResponseDto>(
          'Interview Feedback'
        )
      );
  }

  giveResult(
    applicationId: string,
    interviewId: string,
    body: IJobApplicationInterviewResultRequestDto
  ): Observable<IJobApplicationInterviewMessageResponseDto> {
    this.logger.logUserAction('Interview Result Request', {
      applicationId,
      interviewId,
    });
    return this.apiService
      .patchValidated(
        this.routes.INTERVIEW_RESULT(applicationId, interviewId),
        {
          request: JobApplicationInterviewResultRequestSchema,
          response: JobApplicationInterviewMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IJobApplicationInterviewMessageResponseDto>(
          'Interview Result'
        )
      );
  }

  /** Correct a pass or fail given by mistake, or put it back on hold. */
  changeResult(
    applicationId: string,
    interviewId: string,
    body: IJobApplicationChangeInterviewResultRequestDto
  ): Observable<IJobApplicationInterviewMessageResponseDto> {
    this.logger.logUserAction('Change Interview Result Request', {
      applicationId,
      interviewId,
    });
    return this.apiService
      .patchValidated(
        this.routes.CHANGE_INTERVIEW_RESULT(applicationId, interviewId),
        {
          request: JobApplicationChangeInterviewResultRequestSchema,
          response: JobApplicationInterviewMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IJobApplicationInterviewMessageResponseDto>(
          'Change Interview Result'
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
