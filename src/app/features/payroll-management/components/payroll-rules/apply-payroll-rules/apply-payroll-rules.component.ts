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
import {
  IPayrollRulesApplyFormDto,
  IPayrollRulesApplyResponseDto,
} from '@features/payroll-management/types/payroll.dto';
import { buildApplyPayrollRulesFormConfig } from '@features/payroll-management/config/form/apply-payroll-rules.config';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import { IDialogActionHandler, IEnhancedForm } from '@shared/types';

@Component({
  selector: 'app-apply-payroll-rules',
  imports: [ReactiveFormsModule, InputFieldComponent],
  templateUrl: './apply-payroll-rules.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApplyPayrollRulesComponent
  implements OnInit, IDialogActionHandler
{
  /** Earliest date offered: today, or the version's start when it is ahead. */
  readonly defaultEffectiveFrom = input.required<Date>();
  /** Last day the version is in force; null while it has no end. */
  readonly maxEffectiveFrom = input<Date | null>(null);
  /** "Payroll rules from …" shown above the date. */
  readonly rulesLabel = input<string>('');

  private readonly formService = inject(FormService);
  private readonly payrollService = inject(PayrollService);
  private readonly notificationService = inject(NotificationService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly destroyRef = inject(DestroyRef);

  protected form!: IEnhancedForm<IPayrollRulesApplyFormDto>;

  ngOnInit(): void {
    this.form = this.formService.createForm<IPayrollRulesApplyFormDto>(
      buildApplyPayrollRulesFormConfig(
        this.defaultEffectiveFrom(),
        this.maxEffectiveFrom()
      ),
      {
        destroyRef: this.destroyRef,
        defaultValues: { effectiveFrom: this.defaultEffectiveFrom() },
      }
    );
  }

  onDialogAccept(): void {
    if (this.form.formGroup.invalid) {
      this.form.formGroup.markAllAsTouched();
      return;
    }

    this.payrollService
      .applyPayrollRules(
        this.form.formGroup.getRawValue() as IPayrollRulesApplyFormDto
      )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: result => {
          this.notifyResult(result);
          this.confirmationDialogService.closeDialog();
        },
        error: () => {
          this.notificationService.error(
            PAYROLL_MESSAGES.ERROR.PAYROLL_RULES_APPLY_FAILED
          );
        },
      });
  }

  private notifyResult(result: IPayrollRulesApplyResponseDto): void {
    this.notificationService.success(
      PAYROLL_MESSAGES.SUCCESS.PAYROLL_RULES_APPLIED.replace(
        '{revised}',
        String(result.revised)
      ).replace('{unchanged}', String(result.unchanged))
    );
    if (result.skipped.length) {
      this.notificationService.warning(
        PAYROLL_MESSAGES.VALIDATION.PAYROLL_RULES_SKIPPED.replace(
          '{employees}',
          result.skipped.map(s => `${s.employeeName} (${s.reason})`).join(', ')
        )
      );
    }
  }
}
