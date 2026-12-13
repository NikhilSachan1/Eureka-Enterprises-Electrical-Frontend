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
  McqQuestionAddResponseSchema,
  McqQuestionChangeStatusRequestSchema,
  McqQuestionGetBaseResponseSchema,
  McqQuestionGetRequestSchema,
  McqQuestionGetResponseSchema,
  McqQuestionImportRequestSchema,
  McqQuestionImportResponseSchema,
  McqQuestionMessageResponseSchema,
  McqQuestionUpsertRequestSchema,
} from '../schemas/mcq-question.schema';
import {
  IMcqQuestionAddResponseDto,
  IMcqQuestionChangeStatusRequestDto,
  IMcqQuestionGetBaseResponseDto,
  IMcqQuestionGetFormDto,
  IMcqQuestionGetResponseDto,
  IMcqQuestionImportRequestDto,
  IMcqQuestionImportResponseDto,
  IMcqQuestionMessageResponseDto,
  IMcqQuestionUpsertFormDto,
} from '../types/mcq-question.dto';

@Injectable({
  providedIn: 'root',
})
export class McqQuestionService {
  private readonly logger = inject(LoggerService);
  private readonly apiService = inject(ApiService);

  getQuestionList(
    params?: IMcqQuestionGetFormDto
  ): Observable<IMcqQuestionGetResponseDto> {
    return this.apiService
      .getValidated(
        API_ROUTES.RECRUITMENT.MCQ_QUESTION.LIST,
        {
          request: McqQuestionGetRequestSchema,
          response: McqQuestionGetResponseSchema,
        },
        params
      )
      .pipe(
        this.logResult<IMcqQuestionGetResponseDto>('Get MCQ Question List')
      );
  }

  getQuestionById(
    questionId: string
  ): Observable<IMcqQuestionGetBaseResponseDto> {
    return this.apiService
      .getValidated(API_ROUTES.RECRUITMENT.MCQ_QUESTION.GET_BY_ID(questionId), {
        response: McqQuestionGetBaseResponseSchema,
      })
      .pipe(this.logResult<IMcqQuestionGetBaseResponseDto>('Get MCQ Question'));
  }

  addQuestion(
    formData: IMcqQuestionUpsertFormDto
  ): Observable<IMcqQuestionAddResponseDto> {
    this.logger.logUserAction('Add MCQ Question Request');
    return this.apiService
      .postValidated(
        API_ROUTES.RECRUITMENT.MCQ_QUESTION.ADD,
        {
          request: McqQuestionUpsertRequestSchema,
          response: McqQuestionAddResponseSchema,
        },
        formData
      )
      .pipe(this.logResult<IMcqQuestionAddResponseDto>('Add MCQ Question'));
  }

  editQuestion(
    formData: IMcqQuestionUpsertFormDto,
    questionId: string
  ): Observable<IMcqQuestionMessageResponseDto> {
    this.logger.logUserAction('Edit MCQ Question Request', { questionId });
    return this.apiService
      .patchValidated(
        API_ROUTES.RECRUITMENT.MCQ_QUESTION.EDIT(questionId),
        {
          request: McqQuestionUpsertRequestSchema,
          response: McqQuestionMessageResponseSchema,
        },
        formData
      )
      .pipe(
        this.logResult<IMcqQuestionMessageResponseDto>('Edit MCQ Question')
      );
  }

  deleteQuestion(
    questionId: string
  ): Observable<IMcqQuestionMessageResponseDto> {
    this.logger.logUserAction('Delete MCQ Question Request', { questionId });
    return this.apiService
      .deleteValidated(API_ROUTES.RECRUITMENT.MCQ_QUESTION.DELETE(questionId), {
        response: McqQuestionMessageResponseSchema,
      })
      .pipe(
        this.logResult<IMcqQuestionMessageResponseDto>('Delete MCQ Question')
      );
  }

  changeQuestionStatus(
    body: IMcqQuestionChangeStatusRequestDto,
    questionId: string
  ): Observable<IMcqQuestionMessageResponseDto> {
    this.logger.logUserAction('Change MCQ Question Status Request', {
      questionId,
      ...body,
    });
    return this.apiService
      .patchValidated(
        API_ROUTES.RECRUITMENT.MCQ_QUESTION.CHANGE_STATUS(questionId),
        {
          request: McqQuestionChangeStatusRequestSchema,
          response: McqQuestionMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IMcqQuestionMessageResponseDto>(
          'Change MCQ Question Status'
        )
      );
  }

  importQuestions(
    body: IMcqQuestionImportRequestDto
  ): Observable<IMcqQuestionImportResponseDto> {
    this.logger.logUserAction('Import MCQ Questions Request');
    return this.apiService
      .postValidated(
        API_ROUTES.RECRUITMENT.MCQ_QUESTION.IMPORT,
        {
          request: McqQuestionImportRequestSchema,
          response: McqQuestionImportResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<IMcqQuestionImportResponseDto>('Import MCQ Questions')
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
