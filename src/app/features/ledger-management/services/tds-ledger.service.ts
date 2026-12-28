import { inject, Injectable } from '@angular/core';
import { API_ROUTES } from '@core/constants';
import { ApiService, LoggerService } from '@core/services';
import { catchError, Observable, tap, throwError } from 'rxjs';
import {
  TdsLedgerGetRequestSchema,
  TdsLedgerGetResponseSchema,
} from '../schemas/get-tds-ledger.schema';
import {
  ITdsLedgerGetFormDto,
  ITdsLedgerGetResponseDto,
} from '../types/tds-ledger.dto';
import { EInvoiceLedgerSide } from '../types/invoice-ledger.enum';

@Injectable({
  providedIn: 'root',
})
export class TdsLedgerService {
  private readonly logger = inject(LoggerService);
  private readonly apiService = inject(ApiService);

  /** TDS entries of one side; each side has its own endpoint (and permission). */
  getTdsLedger(
    params: ITdsLedgerGetFormDto
  ): Observable<ITdsLedgerGetResponseDto> {
    this.logger.logUserAction('Get TDS Ledger Request');

    const { LEDGER } = API_ROUTES.SITE.DOCUMENT.INVOICE;
    const endpoint =
      params.partyType === EInvoiceLedgerSide.CONTRACTOR
        ? LEDGER.CONTRACTOR_TDS
        : LEDGER.VENDOR_TDS;

    return this.apiService
      .getValidated(
        endpoint,
        {
          response: TdsLedgerGetResponseSchema,
          request: TdsLedgerGetRequestSchema,
        },
        params
      )
      .pipe(
        tap((response: ITdsLedgerGetResponseDto) => {
          this.logger.logUserAction('Get TDS Ledger Response', response);
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors('Get TDS Ledger Error', error);
          } else {
            this.logger.logUserAction('Get TDS Ledger Error', error);
          }
          return throwError(() => error);
        })
      );
  }
}
