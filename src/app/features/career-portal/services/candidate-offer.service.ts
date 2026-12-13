import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services';
import { API_ROUTES } from '@core/constants';
import {
  AcceptLetterRequestSchema,
  OfferLetterLinkSchema,
  CandidateOfferCounterRequestSchema,
  CandidateOfferDeclineRequestSchema,
  CandidateOfferMessageResponseSchema,
} from '@features/recruitment-shared/schemas/candidate-offer.schema';
import {
  IAcceptLetterRequestDto,
  IOfferLetterLinkDto,
  ICandidateOfferCounterRequestDto,
  ICandidateOfferDeclineRequestDto,
  ICandidateOfferMessageResponseDto,
} from '@features/recruitment-shared/types/candidate-offer.dto';

/** The candidate's job offer: read it and its letter, accept, decline or ask for changes. */
@Injectable({ providedIn: 'root' })
export class CandidateOfferService {
  private readonly apiService = inject(ApiService);

  getLetter(offerId: string): Observable<IOfferLetterLinkDto> {
    return this.apiService.getValidated(
      API_ROUTES.CAREER.OFFERS.LETTER(offerId),
      { response: OfferLetterLinkSchema }
    );
  }

  accept(
    offerId: string,
    body: IAcceptLetterRequestDto
  ): Observable<ICandidateOfferMessageResponseDto> {
    return this.apiService.postValidated(
      API_ROUTES.CAREER.OFFERS.ACCEPT(offerId),
      {
        request: AcceptLetterRequestSchema,
        response: CandidateOfferMessageResponseSchema,
      },
      body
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
