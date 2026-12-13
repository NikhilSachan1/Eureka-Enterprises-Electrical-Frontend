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
  CompanyPolicyAddRequestSchema,
  CompanyPolicyAddResponseSchema,
  CompanyPolicyChangeStatusRequestSchema,
  CompanyPolicyEditRequestSchema,
  CompanyPolicyListResponseSchema,
  CompanyPolicyManageListResponseSchema,
  CompanyPolicyManageSchema,
  CompanyPolicyMessageResponseSchema,
  CompanyPolicyReorderRequestSchema,
  CompanyPolicyVersionListResponseSchema,
} from '../schemas/company-policy.schema';
import {
  ICompanyPolicyAddFormDto,
  ICompanyPolicyAddResponseDto,
  ICompanyPolicyChangeStatusRequestDto,
  ICompanyPolicyEditFormDto,
  ICompanyPolicyManageDto,
  ICompanyPolicyMessageResponseDto,
  ICompanyPolicyReorderRequestDto,
  ICompanyPolicyVersionDto,
  ICompanyPolicyViewDto,
} from '../types/company-policy.dto';

/** Company policy sections: employees read them, HR edits them. */
@Injectable({ providedIn: 'root' })
export class CompanyPolicyService {
  private readonly logger = inject(LoggerService);
  private readonly apiService = inject(ApiService);

  getActivePolicies(): Observable<ICompanyPolicyViewDto[]> {
    return this.apiService
      .getValidated(API_ROUTES.COMPANY_POLICY.LIST, {
        response: CompanyPolicyListResponseSchema,
      })
      .pipe(this.logResult<ICompanyPolicyViewDto[]>('Get Company Policies'));
  }

  getAllPolicies(): Observable<ICompanyPolicyManageDto[]> {
    return this.apiService
      .getValidated(API_ROUTES.COMPANY_POLICY.MANAGE_LIST, {
        response: CompanyPolicyManageListResponseSchema,
      })
      .pipe(
        this.logResult<ICompanyPolicyManageDto[]>('Get All Company Policies')
      );
  }

  getPolicyById(policyId: string): Observable<ICompanyPolicyManageDto> {
    return this.apiService
      .getValidated(API_ROUTES.COMPANY_POLICY.GET_BY_ID(policyId), {
        response: CompanyPolicyManageSchema,
      })
      .pipe(this.logResult<ICompanyPolicyManageDto>('Get Company Policy'));
  }

  getVersions(policyId: string): Observable<ICompanyPolicyVersionDto[]> {
    return this.apiService
      .getValidated(API_ROUTES.COMPANY_POLICY.VERSIONS(policyId), {
        response: CompanyPolicyVersionListResponseSchema,
      })
      .pipe(
        this.logResult<ICompanyPolicyVersionDto[]>(
          'Get Company Policy Versions'
        )
      );
  }

  addPolicy(
    formData: ICompanyPolicyAddFormDto
  ): Observable<ICompanyPolicyAddResponseDto> {
    this.logger.logUserAction('Add Company Policy Request');
    return this.apiService
      .postValidated(
        API_ROUTES.COMPANY_POLICY.ADD,
        {
          request: CompanyPolicyAddRequestSchema,
          response: CompanyPolicyAddResponseSchema,
        },
        formData
      )
      .pipe(this.logResult<ICompanyPolicyAddResponseDto>('Add Company Policy'));
  }

  editPolicy(
    formData: ICompanyPolicyEditFormDto,
    policyId: string
  ): Observable<ICompanyPolicyMessageResponseDto> {
    this.logger.logUserAction('Edit Company Policy Request', { policyId });
    return this.apiService
      .patchValidated(
        API_ROUTES.COMPANY_POLICY.EDIT(policyId),
        {
          request: CompanyPolicyEditRequestSchema,
          response: CompanyPolicyMessageResponseSchema,
        },
        formData
      )
      .pipe(
        this.logResult<ICompanyPolicyMessageResponseDto>('Edit Company Policy')
      );
  }

  changeStatus(
    body: ICompanyPolicyChangeStatusRequestDto,
    policyId: string
  ): Observable<ICompanyPolicyMessageResponseDto> {
    this.logger.logUserAction('Change Company Policy Status Request', {
      policyId,
      ...body,
    });
    return this.apiService
      .patchValidated(
        API_ROUTES.COMPANY_POLICY.CHANGE_STATUS(policyId),
        {
          request: CompanyPolicyChangeStatusRequestSchema,
          response: CompanyPolicyMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<ICompanyPolicyMessageResponseDto>(
          'Change Company Policy Status'
        )
      );
  }

  reorder(
    body: ICompanyPolicyReorderRequestDto
  ): Observable<ICompanyPolicyMessageResponseDto> {
    this.logger.logUserAction('Reorder Company Policies Request');
    return this.apiService
      .patchValidated(
        API_ROUTES.COMPANY_POLICY.REORDER,
        {
          request: CompanyPolicyReorderRequestSchema,
          response: CompanyPolicyMessageResponseSchema,
        },
        body
      )
      .pipe(
        this.logResult<ICompanyPolicyMessageResponseDto>(
          'Reorder Company Policies'
        )
      );
  }

  deletePolicy(policyId: string): Observable<ICompanyPolicyMessageResponseDto> {
    this.logger.logUserAction('Delete Company Policy Request', { policyId });
    return this.apiService
      .deleteValidated(API_ROUTES.COMPANY_POLICY.DELETE(policyId), {
        response: CompanyPolicyMessageResponseSchema,
      })
      .pipe(
        this.logResult<ICompanyPolicyMessageResponseDto>(
          'Delete Company Policy'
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
