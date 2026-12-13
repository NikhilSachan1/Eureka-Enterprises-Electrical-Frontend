import { inject, Injectable } from '@angular/core';
import { API_ROUTES } from '@core/constants';
import { OfferLetterLinkSchema } from '@features/recruitment-shared/schemas/candidate-offer.schema';
import { IOfferLetterLinkDto } from '@features/recruitment-shared/types/candidate-offer.dto';
import { ApiService, LoggerService } from '@core/services';
import {
  catchError,
  MonoTypeOperatorFunction,
  Observable,
  tap,
  throwError,
} from 'rxjs';
import {
  JobApplicationOfferListResponseSchema,
  JobApplicationOfferMessageResponseSchema,
  JobApplicationAmendOfferRequestSchema,
  JobApplicationOfferReasonRequestSchema,
  JobApplicationSendOfferRequestSchema,
} from '../schemas/job-application-offer.schema';
import {
  IJobApplicationAmendOfferRequestDto,
  IJobApplicationOfferListResponseDto,
  IJobApplicationOfferMessageResponseDto,
  IJobApplicationOfferReasonRequestDto,
  IJobApplicationSendOfferRequestDto,
} from '../types/job-application-offer.dto';

/** HR's side of the job offers on an application. */
@Injectable({
  providedIn: 'root',
})
export class JobApplicationOfferService {
  private readonly logger = inject(LoggerService);
  private readonly apiService = inject(ApiService);
  private readonly routes = API_ROUTES.RECRUITMENT.JOB_APPLICATION;

  getOffers(
    applicationId: string
  ): Observable<IJobApplicationOfferListResponseDto> {
    return this.apiService
      .getValidated(this.routes.OFFERS(applicationId), {
        response: JobApplicationOfferListResponseSchema,
      })
      .pipe(
        this.logResult<IJobApplicationOfferListResponseDto>(
          'Get Application Offers'
        )
      );
  }

  send(
    applicationId: string,
    body: IJobApplicationSendOfferRequestDto
  ): Observable<IJobApplicationOfferMessageResponseDto> {
    this.logger.logUserAction('Send Offer Request', { applicationId });
    return this.apiService
      .postValidated(
        this.routes.OFFERS(applicationId),
        {
          request: JobApplicationSendOfferRequestSchema,
          response: JobApplicationOfferMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IJobApplicationOfferMessageResponseDto>('Send Offer')
      );
  }

  revise(
    applicationId: string,
    offerId: string,
    body: IJobApplicationSendOfferRequestDto
  ): Observable<IJobApplicationOfferMessageResponseDto> {
    this.logger.logUserAction('Revise Offer Request', {
      applicationId,
      offerId,
    });
    return this.apiService
      .postValidated(
        this.routes.REVISE_OFFER(applicationId, offerId),
        {
          request: JobApplicationSendOfferRequestSchema,
          response: JobApplicationOfferMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IJobApplicationOfferMessageResponseDto>('Revise Offer')
      );
  }

  keep(
    applicationId: string,
    offerId: string,
    body: IJobApplicationOfferReasonRequestDto
  ): Observable<IJobApplicationOfferMessageResponseDto> {
    this.logger.logUserAction('Keep Offer Request', { applicationId, offerId });
    return this.apiService
      .patchValidated(
        this.routes.KEEP_OFFER(applicationId, offerId),
        {
          request: JobApplicationOfferReasonRequestSchema,
          response: JobApplicationOfferMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IJobApplicationOfferMessageResponseDto>('Keep Offer')
      );
  }

  withdraw(
    applicationId: string,
    offerId: string,
    body: IJobApplicationOfferReasonRequestDto
  ): Observable<IJobApplicationOfferMessageResponseDto> {
    this.logger.logUserAction('Withdraw Offer Request', {
      applicationId,
      offerId,
    });
    return this.apiService
      .patchValidated(
        this.routes.WITHDRAW_OFFER(applicationId, offerId),
        {
          request: JobApplicationOfferReasonRequestSchema,
          response: JobApplicationOfferMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IJobApplicationOfferMessageResponseDto>('Withdraw Offer')
      );
  }

  /** A link to the offer letter PDF of one version. */
  getLetter(
    applicationId: string,
    offerId: string
  ): Observable<IOfferLetterLinkDto> {
    return this.apiService
      .getValidated(this.routes.OFFER_LETTER(applicationId, offerId), {
        response: OfferLetterLinkSchema,
      })
      .pipe(this.logResult<IOfferLetterLinkDto>('Get Offer Letter'));
  }

  /** Change the terms of an accepted offer, with the reason; the candidate sees both. */
  amend(
    applicationId: string,
    offerId: string,
    body: IJobApplicationAmendOfferRequestDto
  ): Observable<IJobApplicationOfferMessageResponseDto> {
    this.logger.logUserAction('Amend Offer Request', {
      applicationId,
      offerId,
    });
    return this.apiService
      .patchValidated(
        this.routes.AMEND_OFFER(applicationId, offerId),
        {
          request: JobApplicationAmendOfferRequestSchema,
          response: JobApplicationOfferMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IJobApplicationOfferMessageResponseDto>('Amend Offer')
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
