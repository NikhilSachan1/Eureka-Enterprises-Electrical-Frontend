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
  JobOpeningAddRequestSchema,
  JobOpeningAddResponseSchema,
  JobOpeningChangeStatusRequestSchema,
  JobOpeningChangeStatusResponseSchema,
  JobOpeningDeleteResponseSchema,
  JobOpeningEditRequestSchema,
  JobOpeningEditResponseSchema,
  JobOpeningGetBaseResponseSchema,
  JobOpeningGetRequestSchema,
  JobOpeningGetResponseSchema,
} from '../schemas';
import {
  IJobOpeningAddFormDto,
  IJobOpeningAddResponseDto,
  IJobOpeningChangeStatusFormDto,
  IJobOpeningChangeStatusResponseDto,
  IJobOpeningDeleteResponseDto,
  IJobOpeningEditFormDto,
  IJobOpeningEditResponseDto,
  IJobOpeningGetBaseResponseDto,
  IJobOpeningGetFormDto,
  IJobOpeningGetResponseDto,
} from '../types/job-opening.dto';

@Injectable({
  providedIn: 'root',
})
export class JobOpeningService {
  private readonly logger = inject(LoggerService);
  private readonly apiService = inject(ApiService);

  addJobOpening(
    formData: IJobOpeningAddFormDto
  ): Observable<IJobOpeningAddResponseDto> {
    this.logger.logUserAction('Add Job Opening Request');

    return this.apiService
      .postValidated(
        API_ROUTES.RECRUITMENT.JOB_OPENING.ADD,
        {
          response: JobOpeningAddResponseSchema,
          request: JobOpeningAddRequestSchema,
        },
        formData
      )
      .pipe(this.logResult<IJobOpeningAddResponseDto>('Add Job Opening'));
  }

  editJobOpening(
    formData: IJobOpeningEditFormDto,
    jobOpeningId: string
  ): Observable<IJobOpeningEditResponseDto> {
    this.logger.logUserAction('Edit Job Opening Request', { jobOpeningId });

    return this.apiService
      .patchValidated(
        API_ROUTES.RECRUITMENT.JOB_OPENING.EDIT(jobOpeningId),
        {
          response: JobOpeningEditResponseSchema,
          request: JobOpeningEditRequestSchema,
        },
        formData
      )
      .pipe(this.logResult<IJobOpeningEditResponseDto>('Edit Job Opening'));
  }

  changeJobOpeningStatus(
    formData: IJobOpeningChangeStatusFormDto,
    jobOpeningId: string
  ): Observable<IJobOpeningChangeStatusResponseDto> {
    this.logger.logUserAction('Change Job Opening Status Request', {
      jobOpeningId,
    });

    return this.apiService
      .patchValidated(
        API_ROUTES.RECRUITMENT.JOB_OPENING.CHANGE_STATUS(jobOpeningId),
        {
          response: JobOpeningChangeStatusResponseSchema,
          request: JobOpeningChangeStatusRequestSchema,
        },
        formData
      )
      .pipe(
        this.logResult<IJobOpeningChangeStatusResponseDto>(
          'Change Job Opening Status'
        )
      );
  }

  deleteJobOpening(
    jobOpeningId: string
  ): Observable<IJobOpeningDeleteResponseDto> {
    this.logger.logUserAction('Delete Job Opening Request', { jobOpeningId });

    return this.apiService
      .deleteValidated(
        API_ROUTES.RECRUITMENT.JOB_OPENING.DELETE(jobOpeningId),
        {
          response: JobOpeningDeleteResponseSchema,
        }
      )
      .pipe(this.logResult<IJobOpeningDeleteResponseDto>('Delete Job Opening'));
  }

  getJobOpeningList(
    params?: IJobOpeningGetFormDto
  ): Observable<IJobOpeningGetResponseDto> {
    this.logger.logUserAction('Get Job Opening List Request');

    return this.apiService
      .getValidated(
        API_ROUTES.RECRUITMENT.JOB_OPENING.LIST,
        {
          response: JobOpeningGetResponseSchema,
          request: JobOpeningGetRequestSchema,
        },
        params
      )
      .pipe(this.logResult<IJobOpeningGetResponseDto>('Get Job Opening List'));
  }

  getJobOpeningById(
    jobOpeningId: string
  ): Observable<IJobOpeningGetBaseResponseDto> {
    this.logger.logUserAction('Get Job Opening Request', { jobOpeningId });

    return this.apiService
      .getValidated(
        API_ROUTES.RECRUITMENT.JOB_OPENING.GET_BY_ID(jobOpeningId),
        {
          response: JobOpeningGetBaseResponseSchema,
        }
      )
      .pipe(this.logResult<IJobOpeningGetBaseResponseDto>('Get Job Opening'));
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
