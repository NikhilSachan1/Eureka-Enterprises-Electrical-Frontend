import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services';
import { API_ROUTES } from '@core/constants';
import { AcceptLetterRequestSchema } from '@features/recruitment-shared/schemas/candidate-offer.schema';
import {
  JoiningLetterLinkSchema,
  JoiningMessageResponseSchema,
} from '@features/recruitment-shared/schemas/candidate-joining.schema';
import {
  IJoiningLetterLinkDto,
  IJoiningMessageResponseDto,
} from '@features/recruitment-shared/types/candidate-joining.dto';
import { IAcceptLetterRequestDto } from '@features/recruitment-shared/types/candidate-offer.dto';

/** The candidate's appointment letter: read it and accept it. */
@Injectable({ providedIn: 'root' })
export class CandidateJoiningService {
  private readonly apiService = inject(ApiService);

  getLetter(offerId: string): Observable<IJoiningLetterLinkDto> {
    return this.apiService.getValidated(
      API_ROUTES.CAREER.OFFERS.JOINING_LETTER(offerId),
      { response: JoiningLetterLinkSchema }
    );
  }

  accept(
    offerId: string,
    body: IAcceptLetterRequestDto
  ): Observable<IJoiningMessageResponseDto> {
    return this.apiService.postValidated(
      API_ROUTES.CAREER.OFFERS.JOINING_ACCEPT(offerId),
      {
        request: AcceptLetterRequestSchema,
        response: JoiningMessageResponseSchema,
      },
      body
    );
  }
}
