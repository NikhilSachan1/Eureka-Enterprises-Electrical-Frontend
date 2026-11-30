import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DrawerDetailBase } from '@shared/base/drawer-detail.base';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import { FormService, NotificationService } from '@shared/services';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import {
  IFoodAllowanceRow,
  IFoodAllowanceUpdateFormDto,
} from '@features/payroll-management/types/payroll.dto';
import {
  FOOD_ALLOWANCE_INLINE_FIELD_CONFIG,
  FOOD_ALLOWANCE_INLINE_FORM_CONFIG,
} from '@features/payroll-management/config/form/food-allowance.config';
import { EButtonVariant, IEnhancedForm } from '@shared/types';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-edit-food-allowance',
  imports: [
    ReactiveFormsModule,
    InputFieldComponent,
    ButtonComponent,
    CurrencyPipe,
  ],
  templateUrl: './edit-food-allowance.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditFoodAllowanceComponent
  extends DrawerDetailBase
  implements OnInit
{
  protected readonly drawerData = inject(DRAWER_DATA) as {
    row: IFoodAllowanceRow;
    companyAmount: number;
  };

  private readonly formService = inject(FormService);
  private readonly payrollService = inject(PayrollService);
  private readonly notificationService = inject(NotificationService);

  protected readonly FOOD_ALLOWANCE_INLINE_FIELD_CONFIG =
    FOOD_ALLOWANCE_INLINE_FIELD_CONFIG;

  protected readonly EButtonVariant = EButtonVariant;
  protected readonly isSaving = signal(false);
  protected form!: IEnhancedForm<IFoodAllowanceUpdateFormDto>;

  override ngOnInit(): void {
    super.ngOnInit();
    this.form = this.formService.createForm<IFoodAllowanceUpdateFormDto>(
      FOOD_ALLOWANCE_INLINE_FORM_CONFIG,
      {
        destroyRef: this.destroyRef,
        defaultValues: { amount: this.drawerData.row.monthlyAmount },
      }
    );
  }

  protected save(): void {
    if (this.form.formGroup.invalid) {
      return;
    }
    const { amount } =
      this.form.formGroup.getRawValue() as IFoodAllowanceUpdateFormDto;
    this.isSaving.set(true);

    this.payrollService
      .updateFoodAllowance(this.drawerData.row.userId, { amount })
      .pipe(
        finalize(() => this.isSaving.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.notificationService.success(
            PAYROLL_MESSAGES.SUCCESS.FOOD_ALLOWANCE_UPDATED
          );
          this.drawerService.hideDrawer();
        },
        error: () => {
          this.notificationService.error(
            PAYROLL_MESSAGES.ERROR.FOOD_ALLOWANCE_UPDATE_FAILED
          );
        },
      });
  }

  protected resetToCompany(): void {
    this.form.formGroup.patchValue({
      amount: this.drawerData.companyAmount,
    });
  }
}
