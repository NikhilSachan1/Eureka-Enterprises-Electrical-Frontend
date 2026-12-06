import {
  ChangeDetectionStrategy,
  Component,
  signal,
  OnInit,
  inject,
  computed,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { StepperComponent } from '@shared/components/stepper/stepper.component';
import {
  ADD_EMPLOYEE_FORM_CONFIG,
  ADD_EMPLOYEE_STEPPER_CONFIG,
} from '@features/employee-management/configs';
import {
  AppConfigurationService,
  RouterNavigationService,
} from '@shared/services';
import { IPageHeaderConfig } from '@shared/types';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { EMPLOYEE_MESSAGES, EMPLOYEE_FORM_STEPS } from '../../constants';
import {
  IEmployeeAddFormDto,
  IEmployeeAddUiFormDto,
  IEmployeeGetNextEmployeeIdResponseDto,
} from '@features/employee-management/types/employee.dto';
import { EmployeeService } from '@features/employee-management/services/employee.service';
import { ActivatedRoute } from '@angular/router';
import { SalaryStructureEditorComponent } from '@features/payroll-management/shared/components/salary-structure-editor/salary-structure-editor.component';
import { omitGrossSalaryFromFormData } from '@features/payroll-management/shared/utils/salary-calculation.util';
import { FormBase } from '@shared/base/form.base';
import { PayrollService } from '@features/payroll-management/services/payroll.service';

@Component({
  selector: 'app-add-employee',
  imports: [
    StepperComponent,
    ReactiveFormsModule,
    PageHeaderComponent,
    InputFieldComponent,
    ButtonComponent,
    SalaryStructureEditorComponent,
  ],
  templateUrl: './add-employee.component.html',
  styleUrl: './add-employee.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddEmployeeComponent
  extends FormBase<IEmployeeAddUiFormDto>
  implements OnInit
{
  private readonly employeeService = inject(EmployeeService);
  private readonly routerNavigationService = inject(RouterNavigationService);
  private readonly appConfigurationService = inject(AppConfigurationService);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly payrollService = inject(PayrollService);
  protected pageHeaderConfig = computed(() => this.getPageHeaderConfig());
  protected readonly initialEmployeeData = signal<Record<
    string,
    Partial<IEmployeeAddUiFormDto>
  > | null>(null);
  private readonly employeeId = signal<string>('');

  ngOnInit(): void {
    this.loadEmployeeDataFromRoute();
    this.prefillCompanyFoodAllowance();

    this.stepperConfig = ADD_EMPLOYEE_STEPPER_CONFIG;
    this.multiStepForm =
      this.formService.createMultiStepForm<IEmployeeAddUiFormDto>(
        ADD_EMPLOYEE_FORM_CONFIG,
        this.destroyRef,
        this.initialEmployeeData()
      );
  }

  private prefillCompanyFoodAllowance(): void {
    this.payrollService
      .getCompanyFoodAllowance()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ amount }) => {
          const allowanceStep = EMPLOYEE_FORM_STEPS.ALLOWANCES.toString();
          const existing = this.initialEmployeeData() ?? {};
          this.initialEmployeeData.set({
            ...existing,
            [allowanceStep]: {
              ...(existing[allowanceStep] ?? {}),
              foodAllowanceMonthly: amount,
            },
          });
          const form = this.multiStepForm?.forms[allowanceStep];
          form?.formGroup.patchValue({ foodAllowanceMonthly: amount });
        },
        error: () => {
          // non-critical — the user can type the amount manually
        },
      });
  }

  private loadEmployeeDataFromRoute(): void {
    const nextEmployeeCodeFromResolver = this.activatedRoute.snapshot.data[
      'nextEmployeeCode'
    ] as IEmployeeGetNextEmployeeIdResponseDto;

    if (!nextEmployeeCodeFromResolver) {
      this.logger.logUserAction('No next employee code found in route');
      const routeSegments = [ROUTE_BASE_PATHS.EMPLOYEE, ROUTES.EMPLOYEE.LIST];
      void this.routerNavigationService.navigateToRoute(routeSegments);
      return;
    }

    const prefilledEmployeeData = this.preparePrefilledFormData(
      nextEmployeeCodeFromResolver
    );
    this.initialEmployeeData.set(prefilledEmployeeData);
  }

  private preparePrefilledFormData(
    nextEmployeeCodeFromResolver: IEmployeeGetNextEmployeeIdResponseDto
  ): Record<string, Partial<IEmployeeAddUiFormDto>> {
    const employmentStep = EMPLOYEE_FORM_STEPS.EMPLOYMENT_INFO.toString();
    const { employeeId } = nextEmployeeCodeFromResolver.data;
    this.employeeId.set(employeeId);
    return {
      [employmentStep]: {
        employeeId,
      },
    };
  }

  protected override handleSubmit(): void {
    const formData = this.prepareFormData();
    this.executeAddEmployee(formData);
  }

  private prepareFormData(): IEmployeeAddFormDto {
    let formData = omitGrossSalaryFromFormData(this.multiStepForm.getRawData());
    formData = {
      ...formData,
      employeeId: this.employeeId(),
    };
    return formData as IEmployeeAddFormDto;
  }

  private executeAddEmployee(formData: IEmployeeAddFormDto): void {
    this.loadingService.show({
      title: EMPLOYEE_MESSAGES.LOADING.ADD,
      message: EMPLOYEE_MESSAGES.LOADING_MESSAGES.ADD,
    });
    this.multiStepForm.disable();

    this.employeeService
      .addEmployee(formData)
      .pipe(
        finalize(() => {
          this.isSubmitting.set(false);
          this.multiStepForm.enable();
          this.loadingService.hide();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.notificationService.success(EMPLOYEE_MESSAGES.SUCCESS.ADD);
          this.appConfigurationService.refreshEmployeeDropdowns();
          const routeSegments = [
            ROUTE_BASE_PATHS.EMPLOYEE,
            ROUTES.EMPLOYEE.LIST,
          ];
          void this.routerNavigationService.navigateToRoute(routeSegments);
        },
        error: error => {
          this.logger.error(EMPLOYEE_MESSAGES.ERROR.ADD, error);
          this.notificationService.error(EMPLOYEE_MESSAGES.ERROR.ADD);
        },
      });
  }

  protected onReset(): void {
    this.confirmResetMultiStepForm(this.initialEmployeeData() ?? {});
  }

  protected override onResetParticularForm(
    initialData?: Partial<IEmployeeAddUiFormDto>
  ): void {
    const stepInitialData =
      initialData ?? this.initialEmployeeData()?.[this.activeStep().toString()];
    super.onResetParticularForm(stepInitialData);
  }

  private getPageHeaderConfig(): Partial<IPageHeaderConfig> {
    return {
      title: 'Add Employee',
      subtitle: 'Add a new employee',
    };
  }
}
