import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services';
import { API_ROUTES } from '@core/constants';
import {
  CandidateJoiningResponseSchema,
  JoiningLetterLinkSchema,
  JoiningMessageResponseSchema,
} from '../schemas';
import {
  ICandidateJoiningResponseDto,
  IJoiningLetterLinkDto,
  IJoiningMessageResponseDto,
} from '../types/candidate-joining.dto';

/** The candidate's joining letter: read it and accept it. */
@Injectable({ providedIn: 'root' })
export class CandidateJoiningService {
  private readonly apiService = inject(ApiService);

  get(offerId: string): Observable<ICandidateJoiningResponseDto> {
    return this.apiService.getValidated(
      API_ROUTES.CAREER.OFFERS.JOINING(offerId),
      { response: CandidateJoiningResponseSchema }
    );
  }

  getLetter(offerId: string): Observable<IJoiningLetterLinkDto> {
    return this.apiService.getValidated(
      API_ROUTES.CAREER.OFFERS.JOINING_LETTER(offerId),
      { response: JoiningLetterLinkSchema }
    );
  }

  accept(offerId: string): Observable<IJoiningMessageResponseDto> {
    return this.apiService.postValidated(
      API_ROUTES.CAREER.OFFERS.JOINING_ACCEPT(offerId),
      { response: JoiningMessageResponseSchema },
      {}
    );
  }
}
