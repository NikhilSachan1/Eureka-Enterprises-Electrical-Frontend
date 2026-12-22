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
import {
  ExitCandidateListSchema,
  MyResignationResponseSchema,
  RecordResignationRequestSchema,
  ResignationGetRequestSchema,
  ResignationGetResponseSchema,
  ResignationLetterResponseSchema,
  ResignationMessageResponseSchema,
  ResignationReasonRequestSchema,
  ResignationSubmitRequestSchema,
  ResignationTermsRequestSchema,
  ResignationWithdrawRequestSchema,
  TerminateEmployeeRequestSchema,
} from '../schemas/resignation.schema';
import {
  IExitCandidateDto,
  IMyResignationResponseDto,
  IRecordResignationRequestDto,
  IResignationGetFormDto,
  IResignationGetResponseDto,
  IResignationLetterResponseDto,
  IResignationMessageResponseDto,
  IResignationSubmitRequestDto,
  IResignationTermsRequestDto,
  ITerminateEmployeeRequestDto,
} from '../types/resignation.dto';
import {
  EResignationReasonAction,
  EResignationTermsAction,
} from '../types/resignation.enum';

const ROUTES = API_ROUTES.RESIGNATION;

/** Resignations: the employee's own, and HR's list and decisions. */
@Injectable({ providedIn: 'root' })
export class ResignationService {
  private readonly logger = inject(LoggerService);
  private readonly apiService = inject(ApiService);

  getResignationList(
    params: IResignationGetFormDto
  ): Observable<IResignationGetResponseDto> {
    return this.apiService
      .getValidated(
        ROUTES.LIST,
        {
          request: ResignationGetRequestSchema,
          response: ResignationGetResponseSchema,
        },
        params
      )
      .pipe(this.logResult<IResignationGetResponseDto>('Get Resignation List'));
  }

  /** Active employees with no exit open. */
  getExitCandidates(): Observable<IExitCandidateDto[]> {
    return this.apiService
      .getValidated(ROUTES.CANDIDATES, { response: ExitCandidateListSchema })
      .pipe(this.logResult<IExitCandidateDto[]>('Get Exit Candidates'));
  }

  record(
    body: IRecordResignationRequestDto
  ): Observable<IResignationMessageResponseDto> {
    return this.apiService
      .postValidated(
        ROUTES.RECORD,
        {
          request: RecordResignationRequestSchema,
          response: ResignationMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IResignationMessageResponseDto>('Record Resignation')
      );
  }

  terminate(
    body: ITerminateEmployeeRequestDto
  ): Observable<IResignationMessageResponseDto> {
    return this.apiService
      .postValidated(
        ROUTES.TERMINATE,
        {
          request: TerminateEmployeeRequestSchema,
          response: ResignationMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IResignationMessageResponseDto>('Terminate Employee')
      );
  }

  getMyResignation(): Observable<IMyResignationResponseDto> {
    return this.apiService
      .getValidated(ROUTES.MINE, { response: MyResignationResponseSchema })
      .pipe(this.logResult<IMyResignationResponseDto>('Get My Resignation'));
  }

  submit(
    body: IResignationSubmitRequestDto
  ): Observable<IResignationMessageResponseDto> {
    return this.apiService
      .postValidated(
        ROUTES.MINE,
        {
          request: ResignationSubmitRequestSchema,
          response: ResignationMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IResignationMessageResponseDto>('Submit Resignation')
      );
  }

  /** Accept, or change the terms afterwards. */
  saveTerms(
    action: EResignationTermsAction,
    resignationId: string,
    body: IResignationTermsRequestDto
  ): Observable<IResignationMessageResponseDto> {
    const url =
      action === EResignationTermsAction.ACCEPT
        ? ROUTES.ACCEPT(resignationId)
        : ROUTES.CHANGE(resignationId);
    return this.apiService
      .postValidated(
        url,
        {
          request: ResignationTermsRequestSchema,
          response: ResignationMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IResignationMessageResponseDto>(`Resignation ${action}`)
      );
  }

  /** Reject or cancel (HR, with a reason), or withdraw (the employee; the reason is optional). */
  close(
    action: EResignationReasonAction,
    resignationId: string,
    reason: string
  ): Observable<IResignationMessageResponseDto> {
    const request$ =
      action === EResignationReasonAction.WITHDRAW
        ? this.apiService.postValidated(
            ROUTES.WITHDRAW(resignationId),
            {
              request: ResignationWithdrawRequestSchema,
              response: ResignationMessageResponseSchema,
            },
            { note: reason }
          )
        : this.apiService.postValidated(
            action === EResignationReasonAction.REJECT
              ? ROUTES.REJECT(resignationId)
              : ROUTES.CANCEL(resignationId),
            {
              request: ResignationReasonRequestSchema,
              response: ResignationMessageResponseSchema,
            },
            { reason }
          );
    return request$.pipe(
      this.logResult<IResignationMessageResponseDto>(`Resignation ${action}`)
    );
  }

  getLetter(
    resignationId: string,
    isMine: boolean
  ): Observable<IResignationLetterResponseDto> {
    return this.apiService
      .getValidated(
        isMine ? ROUTES.MY_LETTER(resignationId) : ROUTES.LETTER(resignationId),
        { response: ResignationLetterResponseSchema }
      )
      .pipe(
        this.logResult<IResignationLetterResponseDto>('Get Resignation Letter')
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
