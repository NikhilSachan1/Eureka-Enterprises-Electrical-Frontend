import { inject, Injectable } from '@angular/core';
import { API_ROUTES } from '@core/constants';
import { ApiService, LoggerService } from '@core/services';
import { catchError, Observable, throwError } from 'rxjs';
import {
  CompanyProfitabilityGetRequestSchema,
  CompanyProfitabilityGetResponseSchema,
} from '../schemas/get-company-profitability.schema';
import {
  ICompanyProfitabilityGetFormDto,
  ICompanyProfitabilityGetResponseDto,
} from '../types/company-profitability.dto';

@Injectable({
  providedIn: 'root',
})
export class CompanyProfitabilityService {
  private readonly logger = inject(LoggerService);
  private readonly apiService = inject(ApiService);

  /** Figures of every project by month, and what is on no project. */
  getCompanyProfitability(
    params: ICompanyProfitabilityGetFormDto
  ): Observable<ICompanyProfitabilityGetResponseDto> {
    return this.apiService
      .getValidated(
        API_ROUTES.SITE.PROFITABILITY.COMPANY,
        {
          response: CompanyProfitabilityGetResponseSchema,
          request: CompanyProfitabilityGetRequestSchema,
        },
        params
      )
      .pipe(
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Get company profitability error',
              error
            );
          } else {
            this.logger.logUserAction('Get company profitability error', error);
          }
          return throwError(() => error);
        })
      );
  }
}
