import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services';
import { API_ROUTES } from '@core/constants';
import { CompanyPolicyListResponseSchema } from '@features/company-policy-management/schemas/company-policy.schema';
import { ICompanyPolicyViewDto } from '@features/company-policy-management/types/company-policy.dto';

/** The company policies, for the signed-in candidate. */
@Injectable({ providedIn: 'root' })
export class CareerPolicyService {
  private readonly apiService = inject(ApiService);

  list(): Observable<ICompanyPolicyViewDto[]> {
    return this.apiService.getValidated(API_ROUTES.CAREER.POLICIES, {
      response: CompanyPolicyListResponseSchema,
    });
  }
}
