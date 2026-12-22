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
  CancelFinalSettlementRequestSchema,
  FinalSettlementDetailsSchema,
  FinalSettlementGetRequestSchema,
  FinalSettlementGetResponseSchema,
  FinalSettlementMessageResponseSchema,
  FinalSettlementNoteRequestSchema,
  FinalSettlementSchema,
  SettleLedgerRequestSchema,
  SettlementCandidateListSchema,
  SettlementDocumentResponseSchema,
  SettlementStepRequestSchema,
  StartFinalSettlementRequestSchema,
} from '../schemas/final-settlement.schema';
import {
  IFinalSettlementDetailsDto,
  IFinalSettlementDto,
  IFinalSettlementGetFormDto,
  IFinalSettlementGetResponseDto,
  IFinalSettlementMessageResponseDto,
  ISettleLedgerRequestDto,
  ISettlementCandidateDto,
  ISettlementDocumentResponseDto,
  IStartFinalSettlementRequestDto,
} from '../types/final-settlement.dto';
import {
  EFinalSettlementAction,
  ESettlementDocument,
  ESettlementLedger,
  ESettlementLineKind,
} from '../types/final-settlement.enum';
import {
  TSettlementEntryKind,
  TSettlementNoteAction,
} from '../types/final-settlement.interface';

const ROUTES = API_ROUTES.FINAL_SETTLEMENT;

/** Full and final settlements: the list, the drafts, and settling and closing them. */
@Injectable({ providedIn: 'root' })
export class FinalSettlementService {
  private readonly logger = inject(LoggerService);
  private readonly apiService = inject(ApiService);

  getList(
    params: IFinalSettlementGetFormDto
  ): Observable<IFinalSettlementGetResponseDto> {
    return this.apiService
      .getValidated(
        ROUTES.LIST,
        {
          request: FinalSettlementGetRequestSchema,
          response: FinalSettlementGetResponseSchema,
        },
        params
      )
      .pipe(
        this.logResult<IFinalSettlementGetResponseDto>('Get Settlement List')
      );
  }

  getOne(settlementId: string): Observable<IFinalSettlementDto> {
    return this.apiService
      .getValidated(ROUTES.DETAIL(settlementId), {
        response: FinalSettlementSchema,
      })
      .pipe(this.logResult<IFinalSettlementDto>('Get Settlement'));
  }

  /** The open items one by one, and the attendance of the exit month. */
  getDetails(settlementId: string): Observable<IFinalSettlementDetailsDto> {
    return this.apiService
      .getValidated(ROUTES.OPEN_ITEMS(settlementId), {
        response: FinalSettlementDetailsSchema,
      })
      .pipe(
        this.logResult<IFinalSettlementDetailsDto>('Get Settlement Details')
      );
  }

  /** Employees who are leaving and have no settlement yet. */
  getCandidates(): Observable<ISettlementCandidateDto[]> {
    return this.apiService
      .getValidated(ROUTES.CANDIDATES, {
        response: SettlementCandidateListSchema,
      })
      .pipe(
        this.logResult<ISettlementCandidateDto[]>('Get Settlement Candidates')
      );
  }

  start(
    body: IStartFinalSettlementRequestDto
  ): Observable<IFinalSettlementMessageResponseDto> {
    return this.apiService
      .postValidated(
        ROUTES.START,
        {
          request: StartFinalSettlementRequestSchema,
          response: FinalSettlementMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IFinalSettlementMessageResponseDto>('Start Settlement')
      );
  }

  /** The steps with at most a note; when cancelling, the note is the reason. */
  act(
    action: TSettlementNoteAction,
    settlementId: string,
    note: string | null
  ): Observable<IFinalSettlementMessageResponseDto> {
    return this.sendAction(action, settlementId, note).pipe(
      this.logResult<IFinalSettlementMessageResponseDto>(`Settlement ${action}`)
    );
  }

  private sendAction(
    action: TSettlementNoteAction,
    settlementId: string,
    note: string | null
  ): Observable<IFinalSettlementMessageResponseDto> {
    const response = FinalSettlementMessageResponseSchema;
    const request = SettlementStepRequestSchema;
    switch (action) {
      case EFinalSettlementAction.PAYSLIP:
        return this.apiService.postValidated(
          ROUTES.PAYSLIP(settlementId),
          { request, response },
          {}
        );
      case EFinalSettlementAction.ADD_LEAVE:
        return this.addToExpense(settlementId, ESettlementLineKind.LEAVE);
      case EFinalSettlementAction.ADD_NOTICE:
        return this.addToExpense(settlementId, ESettlementLineKind.NOTICE);
      case EFinalSettlementAction.ADD_SALARY_ADJUSTMENT:
        return this.addToExpense(
          settlementId,
          ESettlementLineKind.SALARY_ADJUSTMENT
        );
      case EFinalSettlementAction.CLOSE:
        return this.apiService.postValidated(
          ROUTES.CLOSE(settlementId),
          { request: FinalSettlementNoteRequestSchema, response },
          { note }
        );
      default:
        return this.apiService.postValidated(
          ROUTES.CANCEL(settlementId),
          { request: CancelFinalSettlementRequestSchema, response },
          { reason: note ?? '' }
        );
    }
  }

  private addToExpense(
    settlementId: string,
    kind: TSettlementEntryKind
  ): Observable<IFinalSettlementMessageResponseDto> {
    return this.apiService.postValidated(
      ROUTES.EXPENSE_ENTRIES(settlementId, kind),
      {
        request: SettlementStepRequestSchema,
        response: FinalSettlementMessageResponseSchema,
      },
      {}
    );
  }

  /** Brings the ledger to 0: the company pays, or receives when the employee owes. */
  settleLedger(
    settlementId: string,
    ledger: ESettlementLedger,
    body: ISettleLedgerRequestDto
  ): Observable<IFinalSettlementMessageResponseDto> {
    return this.apiService
      .postValidated(
        ROUTES.SETTLE_LEDGER(settlementId, ledger),
        {
          request: SettleLedgerRequestSchema,
          response: FinalSettlementMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IFinalSettlementMessageResponseDto>('Settle Ledger')
      );
  }

  getDocument(
    settlementId: string,
    document: ESettlementDocument
  ): Observable<ISettlementDocumentResponseDto> {
    return this.apiService
      .getValidated(ROUTES.DOCUMENT(settlementId, document), {
        response: SettlementDocumentResponseSchema,
      })
      .pipe(
        this.logResult<ISettlementDocumentResponseDto>(
          'Get Settlement Document'
        )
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
