import { inject, Injectable } from '@angular/core';
import { API_ROUTES } from '@core/constants';
import { ApiService, LoggerService } from '@core/services';
import { catchError, Observable, tap, throwError } from 'rxjs';
import {
  AddAdvancePaymentRequestSchema,
  AddAdvancePaymentResponseSchema,
  ApproveAdvancePaymentRequestSchema,
  ApproveAdvancePaymentResponseSchema,
  DeleteAdvancePaymentResponseSchema,
  EditAdvancePaymentRequestSchema,
  EditAdvancePaymentResponseSchema,
  AdvancePaymentDetailGetResponseSchema,
  AdvancePaymentDropdownGetRequestSchema,
  AdvancePaymentDropdownGetResponseSchema,
  AdvancePaymentGetRequestSchema,
  AdvancePaymentGetResponseSchema,
  RejectAdvancePaymentRequestSchema,
  RejectAdvancePaymentResponseSchema,
  AddAdvanceRefundRequestSchema,
  AddAdvanceRefundResponseSchema,
} from '../schemas';
import {
  IAddAdvancePaymentFormDto,
  IAddAdvancePaymentResponseDto,
  IApproveAdvancePaymentFormDto,
  IApproveAdvancePaymentResponseDto,
  IDeleteAdvancePaymentResponseDto,
  IEditAdvancePaymentFormDto,
  IEditAdvancePaymentResponseDto,
  IAdvancePaymentDetailGetResponseDto,
  IAdvancePaymentDropdownGetRequestDto,
  IAdvancePaymentDropdownGetResponseDto,
  IAdvancePaymentGetFormDto,
  IAdvancePaymentGetResponseDto,
  IRejectAdvancePaymentFormDto,
  IRejectAdvancePaymentResponseDto,
  IAddAdvanceRefundFormDto,
  IAddAdvanceRefundResponseDto,
} from '../types/advance-payment.dto';

@Injectable({
  providedIn: 'root',
})
export class AdvancePaymentService {
  private readonly logger = inject(LoggerService);
  private readonly apiService = inject(ApiService);

  addAdvancePayment(
    formData: IAddAdvancePaymentFormDto
  ): Observable<IAddAdvancePaymentResponseDto> {
    this.logger.logUserAction('Add Advance Payment');

    return this.apiService
      .postValidated(
        API_ROUTES.SITE.DOCUMENT.ADVANCE_PAYMENT.ADD,
        {
          response: AddAdvancePaymentResponseSchema,
          request: AddAdvancePaymentRequestSchema,
        },
        formData
      )
      .pipe(
        tap((response: IAddAdvancePaymentResponseDto) => {
          this.logger.logUserAction('Add Advance Payment Response', response);
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Add Advance Payment Error',
              error
            );
          } else {
            this.logger.logUserAction('Add Advance Payment Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  editAdvancePayment(
    formData: IEditAdvancePaymentFormDto,
    advancePaymentId: string
  ): Observable<IEditAdvancePaymentResponseDto> {
    this.logger.logUserAction('Edit Advance Payment', { advancePaymentId });

    return this.apiService
      .patchValidated(
        API_ROUTES.SITE.DOCUMENT.ADVANCE_PAYMENT.EDIT(advancePaymentId),
        {
          response: EditAdvancePaymentResponseSchema,
          request: EditAdvancePaymentRequestSchema,
        },
        formData
      )
      .pipe(
        tap((response: IEditAdvancePaymentResponseDto) => {
          this.logger.logUserAction('Edit Advance Payment Response', response);
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Edit Advance Payment Error',
              error
            );
          } else {
            this.logger.logUserAction('Edit Advance Payment Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  deleteAdvancePayment(
    advancePaymentId: string
  ): Observable<IDeleteAdvancePaymentResponseDto> {
    this.logger.logUserAction('Delete Advance Payment', { advancePaymentId });

    return this.apiService
      .deleteValidated(
        API_ROUTES.SITE.DOCUMENT.ADVANCE_PAYMENT.DELETE(advancePaymentId),
        {
          response: DeleteAdvancePaymentResponseSchema,
        }
      )
      .pipe(
        tap((response: IDeleteAdvancePaymentResponseDto) => {
          this.logger.logUserAction(
            'Delete Advance Payment Response',
            response
          );
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Delete Advance Payment Error',
              error
            );
          } else {
            this.logger.logUserAction('Delete Advance Payment Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  approveAdvancePayment(
    formData: IApproveAdvancePaymentFormDto,
    advancePaymentId: string
  ): Observable<IApproveAdvancePaymentResponseDto> {
    this.logger.logUserAction('Approve Advance Payment', { advancePaymentId });

    return this.apiService
      .postValidated(
        API_ROUTES.SITE.DOCUMENT.ADVANCE_PAYMENT.APPROVE(advancePaymentId),
        {
          response: ApproveAdvancePaymentResponseSchema,
          request: ApproveAdvancePaymentRequestSchema,
        },
        formData
      )
      .pipe(
        tap((response: IApproveAdvancePaymentResponseDto) => {
          this.logger.logUserAction(
            'Approve Advance Payment Response',
            response
          );
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Approve Advance Payment Error',
              error
            );
          } else {
            this.logger.logUserAction('Approve Advance Payment Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  rejectAdvancePayment(
    formData: IRejectAdvancePaymentFormDto,
    advancePaymentId: string
  ): Observable<IRejectAdvancePaymentResponseDto> {
    this.logger.logUserAction('Reject Advance Payment', { advancePaymentId });

    return this.apiService
      .postValidated(
        API_ROUTES.SITE.DOCUMENT.ADVANCE_PAYMENT.REJECT(advancePaymentId),
        {
          response: RejectAdvancePaymentResponseSchema,
          request: RejectAdvancePaymentRequestSchema,
        },
        formData
      )
      .pipe(
        tap((response: IRejectAdvancePaymentResponseDto) => {
          this.logger.logUserAction(
            'Reject Advance Payment Response',
            response
          );
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Reject Advance Payment Error',
              error
            );
          } else {
            this.logger.logUserAction('Reject Advance Payment Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  getAdvancePaymentDropdown(
    params: IAdvancePaymentDropdownGetRequestDto
  ): Observable<IAdvancePaymentDropdownGetResponseDto> {
    this.logger.logUserAction('Get Advance Payment Dropdown Request');

    return this.apiService
      .getValidated(
        API_ROUTES.SITE.DOCUMENT.ADVANCE_PAYMENT.DROPDOWN,
        {
          response: AdvancePaymentDropdownGetResponseSchema,
          request: AdvancePaymentDropdownGetRequestSchema,
        },
        params
      )
      .pipe(
        tap((response: IAdvancePaymentDropdownGetResponseDto) => {
          this.logger.logUserAction(
            'Get Advance Payment Dropdown Response',
            response
          );
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Get Advance Payment Dropdown Error',
              error
            );
          } else {
            this.logger.logUserAction(
              'Get Advance Payment Dropdown Error',
              error
            );
          }
          return throwError(() => error);
        })
      );
  }

  getAdvancePaymentList(
    params: IAdvancePaymentGetFormDto
  ): Observable<IAdvancePaymentGetResponseDto> {
    this.logger.logUserAction('Get Advance Payment List Request');

    return this.apiService
      .getValidated(
        API_ROUTES.SITE.DOCUMENT.ADVANCE_PAYMENT.LIST,
        {
          response: AdvancePaymentGetResponseSchema,
          request: AdvancePaymentGetRequestSchema,
        },
        params
      )
      .pipe(
        tap((response: IAdvancePaymentGetResponseDto) => {
          this.logger.logUserAction(
            'Get Advance Payment List Response',
            response
          );
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Get Advance Payment List Error',
              error
            );
          } else {
            this.logger.logUserAction('Get Advance Payment List Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  getAdvancePaymentDetailById(
    advancePaymentId: string
  ): Observable<IAdvancePaymentDetailGetResponseDto> {
    this.logger.logUserAction('Get Advance Payment Detail By Id Request', {
      advancePaymentId,
    });

    return this.apiService
      .getValidated(
        API_ROUTES.SITE.DOCUMENT.ADVANCE_PAYMENT.GET_BY_ID(advancePaymentId),
        {
          response: AdvancePaymentDetailGetResponseSchema,
        }
      )
      .pipe(
        tap((response: IAdvancePaymentDetailGetResponseDto) => {
          this.logger.logUserAction(
            'Get Advance Payment Detail By Id Response',
            response
          );
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Get Advance Payment Detail By Id Error',
              error
            );
          } else {
            this.logger.logUserAction(
              'Get Advance Payment Detail By Id Error',
              error
            );
          }
          return throwError(() => error);
        })
      );
  }

  /** Vendor refund of an advance: saved as a bank transfer received (vendor side), final on save. */
  addAdvanceRefund(
    formData: IAddAdvanceRefundFormDto
  ): Observable<IAddAdvanceRefundResponseDto> {
    this.logger.logUserAction('Add Advance Refund');

    return this.apiService
      .postValidated(
        API_ROUTES.SITE.DOCUMENT.BANK_TRANSFER.ADD_ADVANCE_REFUND,
        {
          response: AddAdvanceRefundResponseSchema,
          request: AddAdvanceRefundRequestSchema,
        },
        formData
      )
      .pipe(
        tap((response: IAddAdvanceRefundResponseDto) => {
          this.logger.logUserAction('Add Advance Refund Response', response);
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Add Advance Refund Error',
              error
            );
          } else {
            this.logger.logUserAction('Add Advance Refund Error', error);
          }
          return throwError(() => error);
        })
      );
  }
}
