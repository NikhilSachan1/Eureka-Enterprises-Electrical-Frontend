import { inject, Injectable } from '@angular/core';
import {
  catchError,
  MonoTypeOperatorFunction,
  Observable,
  tap,
  throwError,
} from 'rxjs';
import { API_ROUTES } from '@core/constants';
import { ApiService, LoggerService } from '@core/services';
import { JoiningLetterLinkSchema } from '@features/recruitment-shared/schemas/candidate-joining.schema';
import { IJoiningLetterLinkDto } from '@features/recruitment-shared/types/candidate-joining.dto';
import {
  JobApplicationJoiningMessageResponseSchema,
  JobApplicationJoiningPanelSchema,
  JobApplicationMarkJoinedRequestSchema,
  JobApplicationMarkJoinedResponseSchema,
  JobApplicationSendJoiningLetterRequestSchema,
} from '../schemas/job-application-joining.schema';
import {
  IJobApplicationJoiningMessageResponseDto,
  IJobApplicationJoiningPanelDto,
  IJobApplicationMarkJoinedRequestDto,
  IJobApplicationMarkJoinedResponseDto,
  IJobApplicationSendJoiningLetterRequestDto,
} from '../types/job-application-joining.dto';

/** HR's side of joining: the letter, sending it, and marking the joining. */
@Injectable({ providedIn: 'root' })
export class JobApplicationJoiningService {
  private readonly apiService = inject(ApiService);
  private readonly logger = inject(LoggerService);
  private readonly routes = API_ROUTES.RECRUITMENT.JOB_APPLICATION;

  getPanel(applicationId: string): Observable<IJobApplicationJoiningPanelDto> {
    return this.apiService
      .getValidated(this.routes.JOINING(applicationId), {
        response: JobApplicationJoiningPanelSchema,
      })
      .pipe(this.logResult<IJobApplicationJoiningPanelDto>('Get Joining'));
  }

  /** The sent letter, or a draft before it is sent. */
  getLetter(applicationId: string): Observable<IJoiningLetterLinkDto> {
    return this.apiService
      .getValidated(this.routes.JOINING_LETTER(applicationId), {
        response: JoiningLetterLinkSchema,
      })
      .pipe(this.logResult<IJoiningLetterLinkDto>('Get Joining Letter'));
  }

  send(
    applicationId: string,
    body: IJobApplicationSendJoiningLetterRequestDto
  ): Observable<IJobApplicationJoiningMessageResponseDto> {
    this.logger.logUserAction('Send Joining Letter Request', { applicationId });
    return this.apiService
      .postValidated(
        this.routes.JOINING_LETTER(applicationId),
        {
          request: JobApplicationSendJoiningLetterRequestSchema,
          response: JobApplicationJoiningMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IJobApplicationJoiningMessageResponseDto>(
          'Send Joining Letter'
        )
      );
  }

  /** The candidate joined: they become an employee and the application Hired. */
  markJoined(
    applicationId: string,
    body: IJobApplicationMarkJoinedRequestDto
  ): Observable<IJobApplicationMarkJoinedResponseDto> {
    this.logger.logUserAction('Mark Joined Request', { applicationId });
    return this.apiService
      .postValidated(
        this.routes.JOINED(applicationId),
        {
          request: JobApplicationMarkJoinedRequestSchema,
          response: JobApplicationMarkJoinedResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IJobApplicationMarkJoinedResponseDto>('Mark Joined')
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
