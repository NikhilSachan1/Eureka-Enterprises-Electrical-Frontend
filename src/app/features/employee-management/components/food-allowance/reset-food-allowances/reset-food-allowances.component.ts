import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ConfirmationDialogService,
  FormService,
  NotificationService,
} from '@shared/services';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import { IFoodAllowanceResetFormDto } from '@features/payroll-management/types/payroll.dto';
import { FOOD_ALLOWANCE_RESET_FORM_CONFIG } from '@features/payroll-management/config/form/food-allowance.config';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import { IDialogActionHandler, IEnhancedForm } from '@shared/types';

@Component({
  selector: 'app-reset-food-allowances',
  imports: [ReactiveFormsModule, InputFieldComponent],
  templateUrl: './reset-food-allowances.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResetFoodAllowancesComponent
  implements OnInit, IDialogActionHandler
{
  readonly onSuccess = input.required<() => void>();

  private readonly formService = inject(FormService);
  private readonly payrollService = inject(PayrollService);
  private readonly notificationService = inject(NotificationService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly destroyRef = inject(DestroyRef);

  protected form!: IEnhancedForm<IFoodAllowanceResetFormDto>;

  ngOnInit(): void {
    this.form = this.formService.createForm<IFoodAllowanceResetFormDto>(
      FOOD_ALLOWANCE_RESET_FORM_CONFIG,
      {
        destroyRef: this.destroyRef,
        defaultValues: { effectiveFrom: new Date() },
      }
    );
  }

  onDialogAccept(): void {
    if (this.form.formGroup.invalid) {
      this.form.formGroup.markAllAsTouched();
      return;
    }

    this.payrollService
      .resetFoodAllowancesToCompany(
        this.form.formGroup.getRawValue() as IFoodAllowanceResetFormDto
      )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ reset }) => {
          this.notificationService.success(
            PAYROLL_MESSAGES.SUCCESS.FOOD_ALLOWANCES_RESET.replace(
              '{count}',
              String(reset)
            )
          );
          this.onSuccess()();
          this.confirmationDialogService.closeDialog();
        },
        error: () => {
          this.notificationService.error(
            PAYROLL_MESSAGES.ERROR.FOOD_ALLOWANCE_RESET_FAILED
          );
        },
      });
  }
}
