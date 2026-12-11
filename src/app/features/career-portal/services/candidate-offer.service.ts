import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services';
import { API_ROUTES } from '@core/constants';
import {
  CandidateOfferCounterRequestSchema,
  CandidateOfferDeclineRequestSchema,
  CandidateOfferMessageResponseSchema,
  CandidateOfferViewSchema,
} from '../schemas';
import {
  ICandidateOfferCounterRequestDto,
  ICandidateOfferDeclineRequestDto,
  ICandidateOfferMessageResponseDto,
  ICandidateOfferViewDto,
} from '../types/candidate-offer.dto';

/** The candidate's job offer: read it, accept, decline or ask for changes. */
@Injectable({ providedIn: 'root' })
export class CandidateOfferService {
  private readonly apiService = inject(ApiService);

  get(offerId: string): Observable<ICandidateOfferViewDto> {
    return this.apiService.getValidated(API_ROUTES.CAREER.OFFERS.GET(offerId), {
      response: CandidateOfferViewSchema,
    });
  }

  accept(offerId: string): Observable<ICandidateOfferMessageResponseDto> {
    return this.apiService.postValidated(
      API_ROUTES.CAREER.OFFERS.ACCEPT(offerId),
      { response: CandidateOfferMessageResponseSchema },
      {}
    );
  }

  decline(
    offerId: string,
    body: ICandidateOfferDeclineRequestDto
  ): Observable<ICandidateOfferMessageResponseDto> {
    return this.apiService.postValidated(
      API_ROUTES.CAREER.OFFERS.DECLINE(offerId),
      {
        request: CandidateOfferDeclineRequestSchema,
        response: CandidateOfferMessageResponseSchema,
      },
      body
    );
  }

  counter(
    offerId: string,
    body: ICandidateOfferCounterRequestDto
  ): Observable<ICandidateOfferMessageResponseDto> {
    return this.apiService.postValidated(
      API_ROUTES.CAREER.OFFERS.COUNTER(offerId),
      {
        request: CandidateOfferCounterRequestSchema,
        response: CandidateOfferMessageResponseSchema,
      },
      body
    );
  }
}
