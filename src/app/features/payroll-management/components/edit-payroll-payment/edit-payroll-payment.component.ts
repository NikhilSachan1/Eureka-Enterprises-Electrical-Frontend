import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { EDIT_PAYROLL_PAYMENT_FORM_CONFIG } from '@features/payroll-management/config/form/edit-payroll-payment.config';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import {
  IEditPayrollPaymentResponseDto,
  IEditPayrollPaymentUIFormDto,
  IPayslipGetBaseResponseDto,
} from '@features/payroll-management/types/payroll.dto';
import { FormBase } from '@shared/base/form.base';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { FORM_VALIDATION_MESSAGES } from '@shared/constants';
import { ConfirmationDialogService } from '@shared/services';
import { IDialogActionHandler } from '@shared/types';
import { finalize } from 'rxjs';

/**
 * Corrects the bank account and paid-on date of paid payslips (a wrong bank or date picked at
 * Mark as Paid). Amounts and status stay as they are; the change is logged with the reason.
 */
@Component({
  selector: 'app-edit-payroll-payment',
  imports: [InputFieldComponent, ReactiveFormsModule],
  templateUrl: './edit-payroll-payment.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditPayrollPaymentComponent
  extends FormBase<IEditPayrollPaymentUIFormDto>
  implements OnInit, IDialogActionHandler
{
  private readonly payrollService = inject(PayrollService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord =
    input.required<IPayslipGetBaseResponseDto[]>();
  protected readonly onSuccess = input.required<() => void>();

  ngOnInit(): void {
    const rows = this.selectedRecord();
    if (!rows?.length) {
      this.notificationService.error(
        FORM_VALIDATION_MESSAGES.SOMETHING_WENT_WRONG
      );
      this.logger.error(
        PAYROLL_MESSAGES.VALIDATION.ACTION_PAYROLL_RECORD_REQUIRED
      );
      return;
    }

    this.form = this.formService.createForm<IEditPayrollPaymentUIFormDto>(
      EDIT_PAYROLL_PAYMENT_FORM_CONFIG,
      {
        destroyRef: this.destroyRef,
        defaultValues: this.currentValues(rows),
      }
    );
  }

  onDialogAccept(): void {
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    this.loadingService.show({
      title: PAYROLL_MESSAGES.LOADING.EDIT_PAYMENT,
      message: PAYROLL_MESSAGES.LOADING_MESSAGES.EDIT_PAYMENT,
    });
    this.form.disable();

    this.payrollService
      .editPaymentDetails({
        ...this.form.getData(),
        payrollIds: this.selectedRecord().map(row => row.id),
      })
      .pipe(
        finalize(() => {
          this.loadingService.hide();
          this.isSubmitting.set(false);
          this.form.enable();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IEditPayrollPaymentResponseDto) => {
          this.notificationService.bulkOperationFromResponse(
            {
              ...response,
              result: Array.from({ length: response.success }, () => ({
                message: response.message,
              })),
            },
            {
              successItemsPath: 'result',
              errorItemsPath: 'errors',
              successMessageKey: 'message',
              errorMessageKey: 'error',
              fallbacks: {
                success: (count: number) =>
                  count === 1
                    ? 'Payment details updated.'
                    : `Payment details updated on ${count} payslips.`,
                error: PAYROLL_MESSAGES.ERROR.EDIT_PAYMENT_FAILED,
                empty: PAYROLL_MESSAGES.ERROR.EDIT_PAYMENT_FAILED,
              },
            }
          );
          this.onSuccess()();
          this.confirmationDialogService.closeDialog();
        },
        error: error => {
          this.logger.error(PAYROLL_MESSAGES.ERROR.EDIT_PAYMENT_FAILED, error);
          const reason = error?.error?.message;
          this.notificationService.error(
            typeof reason === 'string'
              ? reason
              : PAYROLL_MESSAGES.ERROR.EDIT_PAYMENT_FAILED
          );
        },
      });
  }

  /** Bank and date already on the payslips, when every selected one has the same. */
  private currentValues(
    rows: IPayslipGetBaseResponseDto[]
  ): Partial<IEditPayrollPaymentUIFormDto> {
    const [first] = rows;
    const sameAccount = rows.every(
      row => row.paidFromAccountId === first.paidFromAccountId
    );
    const samePaidOn = rows.every(row => row.paidOn === first.paidOn);
    const paidOn = samePaidOn ? this.toLocalDate(first.paidOn) : null;
    return {
      ...(sameAccount && first.paidFromAccountId
        ? { paidFromAccount: first.paidFromAccountId }
        : {}),
      ...(paidOn ? { paidOn } : {}),
    };
  }

  /** "2026-12-05" as a local date (no time-zone shift in the date picker). */
  private toLocalDate(value: string | null | undefined): Date | null {
    if (!value) {
      return null;
    }
    const [year, month, day] = value.slice(0, 10).split('-').map(Number);
    return year && month && day ? new Date(year, month - 1, day) : null;
  }
}
