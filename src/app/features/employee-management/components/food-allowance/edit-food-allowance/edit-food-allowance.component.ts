import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormService,
  NotificationService,
  ConfirmationDialogService,
} from '@shared/services';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import {
  IFoodAllowanceRow,
  IFoodAllowanceUpdateFormDto,
} from '@features/payroll-management/types/payroll.dto';
import {
  FOOD_ALLOWANCE_INLINE_FIELD_CONFIG,
  FOOD_ALLOWANCE_INLINE_FORM_CONFIG,
} from '@features/payroll-management/config/form/food-allowance.config';
import { IDialogActionHandler, IEnhancedForm } from '@shared/types';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';

@Component({
  selector: 'app-edit-food-allowance',
  imports: [ReactiveFormsModule, InputFieldComponent],
  templateUrl: './edit-food-allowance.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditFoodAllowanceComponent
  implements OnInit, IDialogActionHandler
{
  readonly selectedRecord = input.required<IFoodAllowanceRow[]>();
  readonly companyAmount = input.required<number>();
  readonly onSuccess = input.required<() => void>();

  private readonly formService = inject(FormService);
  private readonly payrollService = inject(PayrollService);
  private readonly notificationService = inject(NotificationService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly destroyRef = inject(DestroyRef);

  protected readonly FOOD_ALLOWANCE_INLINE_FIELD_CONFIG =
    FOOD_ALLOWANCE_INLINE_FIELD_CONFIG;
  protected readonly isSaving = signal(false);
  protected form!: IEnhancedForm<IFoodAllowanceUpdateFormDto>;

  protected get row(): IFoodAllowanceRow {
    return this.selectedRecord()[0];
  }

  ngOnInit(): void {
    this.form = this.formService.createForm<IFoodAllowanceUpdateFormDto>(
      FOOD_ALLOWANCE_INLINE_FORM_CONFIG,
      {
        destroyRef: this.destroyRef,
        defaultValues: { amount: this.row.monthlyAmount },
      }
    );
  }

  onDialogAccept(): void {
    if (this.form.formGroup.invalid) {
      return;
    }
    const { amount } =
      this.form.formGroup.getRawValue() as IFoodAllowanceUpdateFormDto;
    this.isSaving.set(true);

    this.payrollService
      .updateFoodAllowance(this.row.userId, { amount })
      .pipe(
        finalize(() => this.isSaving.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.notificationService.success(
            PAYROLL_MESSAGES.SUCCESS.FOOD_ALLOWANCE_UPDATED
          );
          this.onSuccess()();
          this.confirmationDialogService.closeDialog();
        },
        error: () => {
          this.notificationService.error(
            PAYROLL_MESSAGES.ERROR.FOOD_ALLOWANCE_UPDATE_FAILED
          );
        },
      });
  }
}
