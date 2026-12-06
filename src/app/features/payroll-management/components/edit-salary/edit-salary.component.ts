import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { EDIT_SALARY_FORM_CONFIG } from '@features/payroll-management/config';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import {
  ISalaryEditFormDto,
  ISalaryEditUiFormDto,
} from '@features/payroll-management/types/payroll.dto';
import { ButtonComponent } from '@shared/components/button/button.component';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import {
  FORM_VALIDATION_MESSAGES,
  ROUTE_BASE_PATHS,
  ROUTES,
} from '@shared/constants';
import { RouterNavigationService } from '@shared/services';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import { IPageHeaderConfig } from '@shared/types';
import { finalize } from 'rxjs';
import { SalaryStructureEditorComponent } from '@features/payroll-management/shared/components/salary-structure-editor/salary-structure-editor.component';
import { ISalaryDetailResolverResponse } from '@features/payroll-management/types/payroll.interface';
import {
  deriveGrossFromEarnings,
  omitGrossSalaryFromFormData,
} from '@features/payroll-management/shared/utils/salary-calculation.util';
import { FormBase } from '@shared/base/form.base';

@Component({
  selector: 'app-edit-salary',
  imports: [
    PageHeaderComponent,
    InputFieldComponent,
    ButtonComponent,
    ReactiveFormsModule,
    SalaryStructureEditorComponent,
  ],
  templateUrl: './edit-salary.component.html',
  styleUrl: './edit-salary.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditSalaryComponent
  extends FormBase<ISalaryEditUiFormDto>
  implements OnInit
{
  private readonly payrollService = inject(PayrollService);
  private readonly routerNavigationService = inject(RouterNavigationService);
  private readonly activatedRoute = inject(ActivatedRoute);

  protected pageHeaderConfig = computed(() => this.getPageHeaderConfig());

  protected readonly initialSalaryData = signal<ISalaryEditUiFormDto | null>(
    null
  );

  ngOnInit(): void {
    this.loadSalaryDataFromRoute();

    this.form = this.formService.createForm<ISalaryEditUiFormDto>(
      EDIT_SALARY_FORM_CONFIG,
      {
        destroyRef: this.destroyRef,
        defaultValues: this.initialSalaryData(),
      }
    );
  }

  private loadSalaryDataFromRoute(): void {
    const salaryDetailFromResolver = this.activatedRoute.snapshot.data[
      'salaryDetail'
    ] as ISalaryDetailResolverResponse;

    if (!salaryDetailFromResolver) {
      this.logger.error(PAYROLL_MESSAGES.ERROR.NO_SALARY_DATA);
      const routeSegments = [
        ROUTE_BASE_PATHS.PAYROLL,
        ROUTES.PAYROLL.STRUCTURE,
      ];
      void this.routerNavigationService.navigateToRoute(routeSegments);
      return;
    }

    const prefilledSalaryData = this.preparePrefilledFormData(
      salaryDetailFromResolver
    );
    this.initialSalaryData.set(prefilledSalaryData);
  }

  private preparePrefilledFormData(
    salaryDetailFromResolver: ISalaryDetailResolverResponse
  ): ISalaryEditUiFormDto {
    const basicSalary = Number(salaryDetailFromResolver.basicSalary);
    const hra = Number(salaryDetailFromResolver.hra);
    const specialAllowance = Number(salaryDetailFromResolver.specialAllowance);

    return {
      grossSalary: deriveGrossFromEarnings(basicSalary, hra, specialAllowance),
      basicSalary,
      hra,
      specialAllowance,
      pfApplicable: salaryDetailFromResolver.pfApplicable,
      comments: '',
    };
  }

  protected override handleSubmit(): void {
    const salaryStructureId = this.activatedRoute.snapshot.params[
      'salaryStructureId'
    ] as string;
    if (!salaryStructureId) {
      this.logger.error(PAYROLL_MESSAGES.ERROR.NO_SALARY_STRUCTURE_ID);
      this.notificationService.error(
        FORM_VALIDATION_MESSAGES.SOMETHING_WENT_WRONG
      );
      return;
    }
    const formData = this.prepareFormData();
    this.executeEditSalary(formData, salaryStructureId);
  }

  private prepareFormData(): ISalaryEditFormDto {
    return omitGrossSalaryFromFormData(
      this.form.getRawData()
    ) as ISalaryEditFormDto;
  }

  private executeEditSalary(
    formData: ISalaryEditFormDto,
    salaryStructureId: string
  ): void {
    this.loadingService.show({
      title: PAYROLL_MESSAGES.LOADING.EDIT_SALARY,
      message: PAYROLL_MESSAGES.LOADING_MESSAGES.EDIT_SALARY,
    });
    this.form.disable();

    this.payrollService
      .editSalary(formData, salaryStructureId)
      .pipe(
        finalize(() => {
          this.isSubmitting.set(false);
          this.form.enable();
          this.loadingService.hide();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.notificationService.success(
            PAYROLL_MESSAGES.SUCCESS.EDIT_SALARY
          );
          const routeSegments = [
            ROUTE_BASE_PATHS.PAYROLL,
            ROUTES.PAYROLL.STRUCTURE,
          ];
          void this.routerNavigationService.navigateToRoute(routeSegments);
        },
        error: () => {
          this.notificationService.error(PAYROLL_MESSAGES.ERROR.EDIT_SALARY);
        },
      });
  }

  /** Edit page: reset brings back the saved details, so the button says "Undo". */
  protected override resetRestoresSavedDetails(): boolean {
    return true;
  }

  protected onReset(): void {
    this.confirmResetSingleForm(() => {
      this.onResetSingleForm(this.initialSalaryData() ?? {});
    });
  }

  private getPageHeaderConfig(): Partial<IPageHeaderConfig> {
    return {
      title: PAYROLL_MESSAGES.PAGE_HEADER.EDIT_SALARY_TITLE,
      subtitle: PAYROLL_MESSAGES.PAGE_HEADER.EDIT_SALARY_SUBTITLE,
    };
  }
}
