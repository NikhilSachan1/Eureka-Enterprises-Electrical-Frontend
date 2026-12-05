import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ConfirmationDialogService,
  FormService,
  NotificationService,
} from '@shared/services';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import { ICompanyFoodAllowanceUpdateFormDto } from '@features/payroll-management/types/payroll.dto';
import { COMPANY_FOOD_ALLOWANCE_FORM_CONFIG } from '@features/payroll-management/config/form/food-allowance.config';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import { IDialogActionHandler, IEnhancedForm } from '@shared/types';
import { APP_CONFIG } from '@core/config';

/** Sets the company monthly food allowance from a date (a new food_allowance version). */
@Component({
  selector: 'app-update-company-food-allowance',
  imports: [ReactiveFormsModule, InputFieldComponent, CurrencyPipe],
  templateUrl: './update-company-food-allowance.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UpdateCompanyFoodAllowanceComponent
  implements OnInit, IDialogActionHandler
{
  readonly currentAmount = input.required<number>();
  readonly onSuccess = input.required<() => void>();

  private readonly formService = inject(FormService);
  private readonly payrollService = inject(PayrollService);
  private readonly notificationService = inject(NotificationService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly destroyRef = inject(DestroyRef);

  protected readonly currencyFormat = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected form!: IEnhancedForm<ICompanyFoodAllowanceUpdateFormDto>;

  ngOnInit(): void {
    this.form = this.formService.createForm<ICompanyFoodAllowanceUpdateFormDto>(
      COMPANY_FOOD_ALLOWANCE_FORM_CONFIG,
      {
        destroyRef: this.destroyRef,
        defaultValues: {
          amount: this.currentAmount(),
          effectiveFrom: new Date(),
        },
      }
    );
  }

  onDialogAccept(): void {
    if (this.form.formGroup.invalid) {
      this.form.formGroup.markAllAsTouched();
      return;
    }

    this.payrollService
      .updateCompanyFoodAllowance(
        this.form.formGroup.getRawValue() as ICompanyFoodAllowanceUpdateFormDto
      )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.notificationService.success(
            PAYROLL_MESSAGES.SUCCESS.COMPANY_FOOD_ALLOWANCE_UPDATED
          );
          this.onSuccess()();
          this.confirmationDialogService.closeDialog();
        },
        error: () => {
          this.notificationService.error(
            PAYROLL_MESSAGES.ERROR.COMPANY_FOOD_ALLOWANCE_UPDATE_FAILED
          );
        },
      });
  }
}
