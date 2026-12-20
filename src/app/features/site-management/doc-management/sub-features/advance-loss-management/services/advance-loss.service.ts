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
  AddAdvanceLossRequestSchema,
  AddAdvanceLossResponseSchema,
  AdvanceLossGetRequestSchema,
  AdvanceLossGetResponseSchema,
  ApproveAdvanceLossRequestSchema,
  ApproveAdvanceLossResponseSchema,
  DeleteAdvanceLossResponseSchema,
  RejectAdvanceLossRequestSchema,
  RejectAdvanceLossResponseSchema,
} from '../schemas';
import {
  IAddAdvanceLossFormDto,
  IAddAdvanceLossResponseDto,
  IAdvanceLossGetFormDto,
  IAdvanceLossGetResponseDto,
  IApproveAdvanceLossFormDto,
  IApproveAdvanceLossResponseDto,
  IDeleteAdvanceLossResponseDto,
  IRejectAdvanceLossFormDto,
  IRejectAdvanceLossResponseDto,
} from '../types/advance-loss.dto';

/** Advance balances booked as loss (money that will not come back), with approval. */
@Injectable({
  providedIn: 'root',
})
export class AdvanceLossService {
  private readonly logger = inject(LoggerService);
  private readonly apiService = inject(ApiService);
  private readonly routes = API_ROUTES.SITE.DOCUMENT.ADVANCE_LOSS;

  /** Logs the response, and a failed request or a response that does not match its schema. */
  private logged<T>(action: string): MonoTypeOperatorFunction<T> {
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

  addAdvanceLoss(
    formData: IAddAdvanceLossFormDto
  ): Observable<IAddAdvanceLossResponseDto> {
    this.logger.logUserAction('Add Advance Loss');
    return this.apiService
      .postValidated(
        this.routes.ADD,
        {
          response: AddAdvanceLossResponseSchema,
          request: AddAdvanceLossRequestSchema,
        },
        formData
      )
      .pipe(this.logged('Add Advance Loss'));
  }

  getAdvanceLossList(
    params: IAdvanceLossGetFormDto
  ): Observable<IAdvanceLossGetResponseDto> {
    this.logger.logUserAction('Get Advance Loss List Request');
    return this.apiService
      .getValidated(
        this.routes.LIST,
        {
          response: AdvanceLossGetResponseSchema,
          request: AdvanceLossGetRequestSchema,
        },
        params
      )
      .pipe(this.logged('Get Advance Loss List'));
  }

  approveAdvanceLoss(
    formData: IApproveAdvanceLossFormDto,
    lossId: string
  ): Observable<IApproveAdvanceLossResponseDto> {
    this.logger.logUserAction('Approve Advance Loss', { lossId });
    return this.apiService
      .postValidated(
        this.routes.APPROVE(lossId),
        {
          response: ApproveAdvanceLossResponseSchema,
          request: ApproveAdvanceLossRequestSchema,
        },
        formData
      )
      .pipe(this.logged('Approve Advance Loss'));
  }

  rejectAdvanceLoss(
    formData: IRejectAdvanceLossFormDto,
    lossId: string
  ): Observable<IRejectAdvanceLossResponseDto> {
    this.logger.logUserAction('Reject Advance Loss', { lossId });
    return this.apiService
      .postValidated(
        this.routes.REJECT(lossId),
        {
          response: RejectAdvanceLossResponseSchema,
          request: RejectAdvanceLossRequestSchema,
        },
        formData
      )
      .pipe(this.logged('Reject Advance Loss'));
  }

  deleteAdvanceLoss(lossId: string): Observable<IDeleteAdvanceLossResponseDto> {
    this.logger.logUserAction('Delete Advance Loss', { lossId });
    return this.apiService
      .deleteValidated(this.routes.DELETE(lossId), {
        response: DeleteAdvanceLossResponseSchema,
      })
      .pipe(this.logged('Delete Advance Loss'));
  }
}
