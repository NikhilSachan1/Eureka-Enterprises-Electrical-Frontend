import { inject, Injectable } from '@angular/core';
import { ApiService, LoggerService } from '@core/services';
import {
  ISalaryIncrementAddResponseDto,
  ISalaryStructureGetFormDto,
  ISalaryStructureGetResponseDto,
  ISalaryStructureHistoryGetResponseDto,
  ISalaryIncrementAddFormDto,
  ISalaryEditFormDto,
  ISalaryEditResponseDto,
  IPayslipGetFormDto,
  IPayslipGetResponseDto,
  IActionPayrollFormDto,
  IActionPayrollResponseDto,
  IEditPayrollPaymentFormDto,
  IEditPayrollPaymentResponseDto,
  IGeneratePayrollFormDto,
  IGeneratePayrollResponseDto,
  IPayrollRulesGetResponseDto,
  ICompanyFoodAllowanceGetResponseDto,
  ICompanyFoodAllowanceUpdateFormDto,
  ICompanyFoodAllowanceUpdateResponseDto,
  IFoodAllowanceListGetResponseDto,
  IFoodAllowanceListGetRequestDto,
  IFoodAllowanceUpdateFormDto,
  IFoodAllowanceUpdateResponseDto,
  IFoodAllowanceHistoryGetResponseDto,
  IPayslipPatchRequestDto,
  IPayslipBulkEditRequestDto,
  IPayslipGetBaseResponseDto,
  IPayrollRulesApplyFormDto,
  IPayrollRulesVersionsGetResponseDto,
  IPayrollRulesVersionsGetRequestDto,
  IPayrollRulesVersionDetail,
  IPayrollRulesVersionSaveRequestDto,
  IPayrollRulesVersionSaveResponseDto,
  IPayrollRulesApplyResponseDto,
  IPayrollMonthSummaryFormDto,
  IPayrollBankReportFormDto,
  IPayrollTimelineGetResponseDto,
  IPayrollMonthSummaryResponseDto,
} from '../types/payroll.dto';
import { catchError, Observable, shareReplay, tap, throwError } from 'rxjs';
import { API_ROUTES } from '@core/constants';
import { CONFIGURATION_KEYS } from '@shared/constants';
import { PaginatedDropdownService } from '@shared/services/paginated-dropdown.service';
import {
  ActionPayrollRequestSchema,
  ActionPayrollResponseSchema,
  EditPayrollPaymentRequestSchema,
  EditPayrollPaymentResponseSchema,
  GeneratePayrollRequestSchema,
  GeneratePayrollResponseSchema,
  PayrollMonthSummaryRequestSchema,
  PayrollBankReportRequestSchema,
  PayrollTimelineGetResponseSchema,
  PayrollMonthSummaryResponseSchema,
  PayrollRulesGetResponseSchema,
  CompanyFoodAllowanceGetResponseSchema,
  CompanyFoodAllowanceUpdateRequestSchema,
  CompanyFoodAllowanceUpdateResponseSchema,
  FoodAllowanceListGetResponseSchema,
  FoodAllowanceListGetRequestSchema,
  FoodAllowanceUpdateRequestSchema,
  FoodAllowanceUpdateResponseSchema,
  FoodAllowanceHistoryGetResponseSchema,
  PayslipGetBaseResponseSchema,
  PayslipGetRequestSchema,
  PayslipGetResponseSchema,
  PayslipPatchRequestSchema,
  PayslipBulkEditRequestSchema,
  PayrollRulesApplyRequestSchema,
  PayrollRulesVersionsGetResponseSchema,
  PayrollRulesVersionsGetRequestSchema,
  PayrollRulesVersionDetailGetResponseSchema,
  PayrollRulesVersionSaveRequestSchema,
  PayrollRulesVersionSaveResponseSchema,
  PayrollRulesApplyResponseSchema,
  SalaryEditRequestSchema,
  SalaryEditResponseSchema,
  SalaryIncrementAddRequestSchema,
  SalaryIncrementAddResponseSchema,
  SalaryStructureGetRequestSchema,
  SalaryStructureGetResponseSchema,
} from '../schemas';
import { SalaryStructureHistoryGetResponseSchema } from '../schemas/get-salary-change-history.schema';

@Injectable({
  providedIn: 'root',
})
export class PayrollService {
  private readonly logger = inject(LoggerService);
  private readonly apiService = inject(ApiService);
  private readonly paginatedDropdownService = inject(PaginatedDropdownService);

  addSalaryIncrement(
    formData: ISalaryIncrementAddFormDto
  ): Observable<ISalaryIncrementAddResponseDto> {
    this.logger.logUserAction('Add Salary Increment Request');

    return this.apiService
      .postValidated(
        API_ROUTES.PAYROLL.ADD_SALARY_INCREMENT,
        {
          response: SalaryIncrementAddResponseSchema,
          request: SalaryIncrementAddRequestSchema,
        },
        formData
      )
      .pipe(
        tap((response: ISalaryIncrementAddResponseDto) => {
          this.logger.logUserAction('Add Salary Increment Response', response);
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Add Salary Increment Error',
              error
            );
          } else {
            this.logger.logUserAction('Add Salary Increment Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  editSalary(
    formData: ISalaryEditFormDto,
    salaryStructureId: string
  ): Observable<ISalaryEditResponseDto> {
    this.logger.logUserAction('Edit Salary Request');

    return this.apiService
      .patchValidated(
        API_ROUTES.PAYROLL.EDIT(salaryStructureId),
        {
          response: SalaryEditResponseSchema,
          request: SalaryEditRequestSchema,
        },
        formData
      )
      .pipe(
        tap((response: ISalaryEditResponseDto) => {
          this.logger.logUserAction('Edit Salary Response', response);
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors('Edit Salary Error', error);
          } else {
            this.logger.logUserAction('Edit Salary Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  actionPayroll(
    formData: IActionPayrollFormDto
  ): Observable<IActionPayrollResponseDto> {
    this.logger.logUserAction('Action Payroll Request');

    return this.apiService
      .postValidated(
        API_ROUTES.PAYROLL.ACTION,
        {
          response: ActionPayrollResponseSchema,
          request: ActionPayrollRequestSchema,
        },
        formData
      )
      .pipe(
        tap((response: IActionPayrollResponseDto) => {
          this.logger.logUserAction('Action Payroll Response', response);
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors('Action Payroll Error', error);
          } else {
            this.logger.logUserAction('Action Payroll Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  /** Corrects the bank account / paid-on date of payslips that are already paid. */
  editPaymentDetails(
    formData: IEditPayrollPaymentFormDto
  ): Observable<IEditPayrollPaymentResponseDto> {
    this.logger.logUserAction('Edit Payroll Payment Request');

    return this.apiService
      .postValidated(
        API_ROUTES.PAYROLL.PAYMENT_DETAILS,
        {
          response: EditPayrollPaymentResponseSchema,
          request: EditPayrollPaymentRequestSchema,
        },
        formData
      )
      .pipe(
        tap((response: IEditPayrollPaymentResponseDto) => {
          this.logger.logUserAction('Edit Payroll Payment Response', response);
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Edit Payroll Payment Error',
              error
            );
          } else {
            this.logger.logUserAction('Edit Payroll Payment Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  cancelPayroll(
    formData: IActionPayrollFormDto
  ): Observable<IActionPayrollResponseDto> {
    this.logger.logUserAction('Cancel Payroll Request');

    return this.apiService
      .postValidated(
        API_ROUTES.PAYROLL.CANCEL,
        {
          response: ActionPayrollResponseSchema,
          request: ActionPayrollRequestSchema,
        },
        formData
      )
      .pipe(
        tap((response: IActionPayrollResponseDto) => {
          this.logger.logUserAction('Cancel Payroll Response', response);
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors('Cancel Payroll Error', error);
          } else {
            this.logger.logUserAction('Cancel Payroll Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  generatePayroll(
    formData: IGeneratePayrollFormDto
  ): Observable<IGeneratePayrollResponseDto> {
    this.logger.logUserAction('Generate Payroll Request');

    return this.apiService
      .postValidated(
        API_ROUTES.PAYROLL.GENERATE,
        {
          response: GeneratePayrollResponseSchema,
          request: GeneratePayrollRequestSchema,
        },
        formData
      )
      .pipe(
        tap((response: IGeneratePayrollResponseDto) => {
          this.logger.logUserAction('Generate Payroll Response', response);
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors('Generate Payroll Error', error);
          } else {
            this.logger.logUserAction('Generate Payroll Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  getSalaryStructureList(
    params?: ISalaryStructureGetFormDto
  ): Observable<ISalaryStructureGetResponseDto> {
    this.logger.logUserAction('Get Salary Structure List Request');

    return this.apiService
      .getValidated(
        API_ROUTES.PAYROLL.STRUCTURE,
        {
          response: SalaryStructureGetResponseSchema,
          request: SalaryStructureGetRequestSchema,
        },
        params
      )
      .pipe(
        tap((response: ISalaryStructureGetResponseDto) => {
          this.logger.logUserAction(
            'Get Salary Structure List Response',
            response
          );
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Get Salary Structure List Error',
              error
            );
          } else {
            this.logger.logUserAction('Get Salary Structure List Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  getSalaryStructureHistory(
    salaryStructureId: string
  ): Observable<ISalaryStructureHistoryGetResponseDto> {
    this.logger.logUserAction('Get Salary Structure History Request');

    return this.apiService
      .getValidated(
        API_ROUTES.PAYROLL.GET_STRUCTURE_HISTORY(salaryStructureId),
        {
          response: SalaryStructureHistoryGetResponseSchema,
        }
      )
      .pipe(
        tap((response: ISalaryStructureHistoryGetResponseDto) => {
          this.logger.logUserAction(
            'Get Salary Structure History Response',
            response
          );
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Get Salary Structure History Error',
              error
            );
          } else {
            this.logger.logUserAction(
              'Get Salary Structure History Error',
              error
            );
          }
          return throwError(() => error);
        })
      );
  }

  getPayslipList(
    params?: IPayslipGetFormDto
  ): Observable<IPayslipGetResponseDto> {
    this.logger.logUserAction('Get Payslip List Request');

    return this.apiService
      .getValidated(
        API_ROUTES.PAYROLL.GET_PAYSLIP_LIST,
        {
          response: PayslipGetResponseSchema,
          request: PayslipGetRequestSchema,
        },
        params
      )
      .pipe(
        tap((response: IPayslipGetResponseDto) => {
          this.logger.logUserAction('Get Payslip List Response', response);
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors('Get Payslip List Error', error);
          } else {
            this.logger.logUserAction('Get Payslip List Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  /** Where the payroll of a month stands: counts per status and who has none yet. */
  getMonthSummary(
    params: IPayrollMonthSummaryFormDto
  ): Observable<IPayrollMonthSummaryResponseDto> {
    return this.apiService
      .getValidated(
        API_ROUTES.PAYROLL.MONTH_SUMMARY,
        {
          response: PayrollMonthSummaryResponseSchema,
          request: PayrollMonthSummaryRequestSchema,
        },
        params
      )
      .pipe(
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Get Month Summary Error',
              error
            );
          }
          return throwError(() => error);
        })
      );
  }

  /** Salary transfer PDF for the bank: approved and paid payslips of a month. */
  getBankReportBlob(params: IPayrollBankReportFormDto): Observable<Blob> {
    return this.apiService
      .getBlob(
        API_ROUTES.PAYROLL.BANK_REPORT,
        PayrollBankReportRequestSchema.parse(params)
      )
      .pipe(
        catchError(error => {
          this.logger.logUserAction('Get Bank Report Error', error);
          return throwError(() => error);
        })
      );
  }

  /** Activity trail of a payslip: generated, edited, approved, paid, cancelled (oldest first). */
  getPayslipTimeline(
    payslipId: string
  ): Observable<IPayrollTimelineGetResponseDto> {
    return this.apiService
      .getValidated(API_ROUTES.PAYROLL.PAYSLIP_TIMELINE(payslipId), {
        response: PayrollTimelineGetResponseSchema,
      })
      .pipe(
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Get Payslip Timeline Error',
              error
            );
          }
          return throwError(() => error);
        })
      );
  }

  getPayslipBlob(payslipId: string): Observable<Blob> {
    this.logger.logUserAction('Get Payslip Blob Request', { payslipId });

    return this.apiService
      .getBlob(API_ROUTES.PAYROLL.GET_PAYSLIP_BLOB(payslipId))
      .pipe(
        tap(() => {
          this.logger.logUserAction('Get Payslip Blob Response', { payslipId });
        }),
        catchError(error => {
          this.logger.logUserAction('Get Payslip Blob Error', error);
          return throwError(() => error);
        })
      );
  }

  private payrollRules$: Observable<IPayrollRulesGetResponseDto> | null = null;

  /**
   * Payroll rules version in force today (PF / ESIC), for salary previews. Fetched once and
   * shared by every salary form on the page.
   */
  getPayrollRules(): Observable<IPayrollRulesGetResponseDto> {
    this.payrollRules$ ??= this.apiService
      .getValidated(API_ROUTES.PAYROLL.RULES, {
        response: PayrollRulesGetResponseSchema,
      })
      .pipe(
        shareReplay({ bufferSize: 1, refCount: false }),
        catchError(error => {
          this.payrollRules$ = null;
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Get Payroll Rules Error',
              error
            );
          } else {
            this.logger.logUserAction('Get Payroll Rules Error', error);
          }
          return throwError(() => error);
        })
      );
    return this.payrollRules$;
  }

  /** Company monthly food allowance in force today (prefill for new employees). */
  getCompanyFoodAllowance(): Observable<ICompanyFoodAllowanceGetResponseDto> {
    return this.apiService
      .getValidated(API_ROUTES.PAYROLL.COMPANY_FOOD_ALLOWANCE, {
        response: CompanyFoodAllowanceGetResponseSchema,
      })
      .pipe(
        catchError(error => {
          this.logger.logUserAction('Get Company Food Allowance Error', error);
          return throwError(() => error);
        })
      );
  }

  /** Company monthly food allowance from a date (a new food_allowance version). */
  updateCompanyFoodAllowance(
    formData: ICompanyFoodAllowanceUpdateFormDto
  ): Observable<ICompanyFoodAllowanceUpdateResponseDto> {
    this.logger.logUserAction('Update Company Food Allowance Request');
    return this.apiService
      .postValidated(
        API_ROUTES.PAYROLL.COMPANY_FOOD_ALLOWANCE,
        {
          response: CompanyFoodAllowanceUpdateResponseSchema,
          request: CompanyFoodAllowanceUpdateRequestSchema,
        },
        formData
      )
      .pipe(
        catchError(error => {
          this.logger.logUserAction(
            'Update Company Food Allowance Error',
            error
          );
          return throwError(() => error);
        })
      );
  }

  /** Every employee on payroll with the food allowance they get. */
  getFoodAllowances(
    params?: IFoodAllowanceListGetRequestDto
  ): Observable<IFoodAllowanceListGetResponseDto> {
    this.logger.logUserAction('Get Food Allowances Request');
    return this.apiService
      .getValidated(
        API_ROUTES.PAYROLL.FOOD_ALLOWANCES,
        {
          response: FoodAllowanceListGetResponseSchema,
          request: FoodAllowanceListGetRequestSchema,
        },
        params
      )
      .pipe(
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Get Food Allowances Error',
              error
            );
          } else {
            this.logger.logUserAction('Get Food Allowances Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  updateFoodAllowance(
    userId: string,
    formData: IFoodAllowanceUpdateFormDto
  ): Observable<IFoodAllowanceUpdateResponseDto> {
    this.logger.logUserAction('Update Food Allowance Request', { userId });
    return this.apiService
      .patchValidated(
        API_ROUTES.PAYROLL.UPDATE_FOOD_ALLOWANCE(userId),
        {
          response: FoodAllowanceUpdateResponseSchema,
          request: FoodAllowanceUpdateRequestSchema,
        },
        formData
      )
      .pipe(
        catchError(error => {
          this.logger.logUserAction('Update Food Allowance Error', error);
          return throwError(() => error);
        })
      );
  }

  getFoodAllowanceHistory(
    userId: string
  ): Observable<IFoodAllowanceHistoryGetResponseDto> {
    return this.apiService
      .getValidated(API_ROUTES.PAYROLL.FOOD_ALLOWANCE_HISTORY(userId), {
        response: FoodAllowanceHistoryGetResponseSchema,
      })
      .pipe(
        catchError(error => {
          this.logger.logUserAction('Get Food Allowance History Error', error);
          return throwError(() => error);
        })
      );
  }

  /** One page of payroll rules versions, newest first (no rule values). */
  getPayrollRulesVersions(
    params: IPayrollRulesVersionsGetRequestDto
  ): Observable<IPayrollRulesVersionsGetResponseDto> {
    return this.apiService
      .getValidated(
        API_ROUTES.PAYROLL.RULES_VERSIONS,
        {
          response: PayrollRulesVersionsGetResponseSchema,
          request: PayrollRulesVersionsGetRequestSchema,
        },
        params
      )
      .pipe(
        catchError(error => {
          this.logger.logUserAction('Get Payroll Rules Versions Error', error);
          return throwError(() => error);
        })
      );
  }

  /** One version with its rules and the previous version's, fetched when it is opened. */
  getPayrollRulesVersion(id: string): Observable<IPayrollRulesVersionDetail> {
    return this.apiService
      .getValidated(API_ROUTES.PAYROLL.RULES_VERSION(id), {
        response: PayrollRulesVersionDetailGetResponseSchema,
      })
      .pipe(
        catchError(error => {
          this.logger.logUserAction('Get Payroll Rules Version Error', error);
          return throwError(() => error);
        })
      );
  }

  /** Adds a version (id null) or edits an upcoming one; the cached rules in force are dropped. */
  savePayrollRulesVersion(
    id: string | null,
    payload: IPayrollRulesVersionSaveRequestDto
  ): Observable<IPayrollRulesVersionSaveResponseDto> {
    this.logger.logUserAction('Save Payroll Rules Version Request', { id });
    const schema = {
      response: PayrollRulesVersionSaveResponseSchema,
      request: PayrollRulesVersionSaveRequestSchema,
    };
    // The open-ended salary split slab is sent as upTo: null, which cleaning would drop.
    const options = { skipClean: true };
    const request$ = id
      ? this.apiService.patchValidated(
          API_ROUTES.PAYROLL.RULES_VERSION(id),
          schema,
          payload,
          options
        )
      : this.apiService.postValidated(
          API_ROUTES.PAYROLL.RULES_VERSIONS,
          schema,
          payload,
          options
        );
    return request$.pipe(
      tap(() => this.onRulesVersionsChanged()),
      catchError(error => {
        this.logger.logUserAction('Save Payroll Rules Version Error', error);
        return throwError(() => error);
      })
    );
  }

  deletePayrollRulesVersion(
    id: string
  ): Observable<IPayrollRulesVersionSaveResponseDto> {
    this.logger.logUserAction('Delete Payroll Rules Version Request', { id });
    return this.apiService
      .deleteValidated(API_ROUTES.PAYROLL.RULES_VERSION(id), {
        response: PayrollRulesVersionSaveResponseSchema,
      })
      .pipe(
        tap(() => this.onRulesVersionsChanged()),
        catchError(error => {
          this.logger.logUserAction(
            'Delete Payroll Rules Version Error',
            error
          );
          return throwError(() => error);
        })
      );
  }

  /** Revises every active salary structure under the payroll rules in force on the date. */
  applyPayrollRules(
    formData: IPayrollRulesApplyFormDto
  ): Observable<IPayrollRulesApplyResponseDto> {
    this.logger.logUserAction('Apply Payroll Rules Request');
    return this.apiService
      .postValidated(
        API_ROUTES.PAYROLL.APPLY_PAYROLL_RULES,
        {
          response: PayrollRulesApplyResponseSchema,
          request: PayrollRulesApplyRequestSchema,
        },
        formData
      )
      .pipe(
        catchError(error => {
          this.logger.logUserAction('Apply Payroll Rules Error', error);
          return throwError(() => error);
        })
      );
  }

  patchPayslip(
    payslipId: string,
    dto: IPayslipPatchRequestDto
  ): Observable<IPayslipGetBaseResponseDto> {
    return this.apiService
      .patchValidated(
        API_ROUTES.PAYROLL.PATCH_PAYSLIP(payslipId),
        {
          response: PayslipGetBaseResponseSchema,
          request: PayslipPatchRequestSchema,
        },
        dto
      )
      .pipe(
        catchError(error => {
          this.logger.logUserAction('Patch Payslip Error', error);
          return throwError(() => error);
        })
      );
  }

  /** Changed amounts of many DRAFT payslips with one reason (the bulk edit sheet). */
  bulkEditPayslips(
    dto: IPayslipBulkEditRequestDto
  ): Observable<IActionPayrollResponseDto> {
    return this.apiService
      .postValidated(
        API_ROUTES.PAYROLL.BULK_EDIT_PAYSLIPS,
        {
          response: ActionPayrollResponseSchema,
          request: PayslipBulkEditRequestSchema,
        },
        dto
      )
      .pipe(
        catchError(error => {
          this.logger.logUserAction('Bulk Edit Payslips Error', error);
          return throwError(() => error);
        })
      );
  }

  /** A version was added, edited or removed: drop the cached rules and the versions dropdown. */
  private onRulesVersionsChanged(): void {
    this.payrollRules$ = null;
    this.paginatedDropdownService.invalidate(
      CONFIGURATION_KEYS.PAYROLL.RULES_VERSION_LIST
    );
  }
}
