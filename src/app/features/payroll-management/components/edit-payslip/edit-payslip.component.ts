import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import {
  CurrencyPipe,
  DatePipe,
  DecimalPipe,
  NgTemplateOutlet,
} from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { ConfirmationDialogService } from '@shared/services';
import { IDialogActionHandler, IInputFieldsConfig } from '@shared/types';
import { formatMonthYear } from '@shared/utility';
import { APP_CONFIG } from '@core/config';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import {
  IPayslipGetBaseResponseDto,
  IPayslipPatchRequestDto,
} from '@features/payroll-management/types/payroll.dto';
import {
  IEditPayslipField,
  IEditPayslipTotals,
  IEditPayslipUIFormDto,
  TEditPayslipAmountKey,
} from '@features/payroll-management/types/payroll.interface';
import {
  EDIT_PAYSLIP_FIELDS,
  EDIT_PAYSLIP_FORM_CONFIG,
} from '@features/payroll-management/config/form/edit-payslip.config';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';

/**
 * Edit popup of a DRAFT payslip as one statement: each component with the amount the payroll
 * rules worked out beside the payslip amount, live net pay, the last edit (who / when / why)
 * and a reason. Only changed amounts are sent.
 */
@Component({
  selector: 'app-edit-payslip',
  imports: [
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    NgTemplateOutlet,
    ReactiveFormsModule,
    InputFieldComponent,
  ],
  templateUrl: './edit-payslip.component.html',
  styleUrl: './edit-payslip.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditPayslipComponent
  extends FormBase<IEditPayslipUIFormDto>
  implements OnInit, IDialogActionHandler
{
  private readonly payrollService = inject(PayrollService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord =
    input.required<IPayslipGetBaseResponseDto[]>();
  protected readonly onSuccess = input.required<() => void>();

  protected readonly currencyFormat = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected readonly dateTimeFormat = APP_CONFIG.DATE_FORMATS.DEFAULT_WITH_TIME;
  protected readonly dateLocale = APP_CONFIG.DATE_FORMATS.DISPLAY_LOCALE;
  protected readonly earningFields = EDIT_PAYSLIP_FIELDS.filter(
    f => f.section === 'earnings'
  );
  protected readonly deductionFields = EDIT_PAYSLIP_FIELDS.filter(
    f => f.section === 'deductions'
  );

  /** Current form amounts, kept in a signal so the totals follow typing. */
  private readonly amounts = signal<
    Partial<Record<TEditPayslipAmountKey, number>>
  >({});

  protected readonly payslip = computed(() => this.selectedRecord()[0]);

  protected readonly employeeName = computed(() => {
    const user = this.payslip()?.user;
    return `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim();
  });

  protected readonly period = computed(() => {
    const p = this.payslip();
    return p ? formatMonthYear(p.month, p.year) : '';
  });

  protected readonly lopDays = computed(() =>
    Number(this.payslip()?.lopDays ?? 0)
  );

  protected readonly holidayBonus = computed(() =>
    Number(this.payslip()?.holidayBonus ?? 0)
  );

  protected readonly totals = computed<IEditPayslipTotals>(() => {
    const p = this.payslip();
    const values = this.amounts();
    const sum = (fields: IEditPayslipField[]): number =>
      fields.reduce((total, f) => total + Number(values[f.key] ?? 0), 0);
    const gross = sum(this.earningFields) + this.holidayBonus();
    const deductions = sum(this.deductionFields);
    const net = gross - deductions;
    return {
      gross,
      deductions,
      net,
      netChange: net - Number(p?.netPayable ?? 0),
      changedCount: EDIT_PAYSLIP_FIELDS.filter(
        f => Number(values[f.key] ?? 0) !== Number(p?.[f.key] ?? 0)
      ).length,
    };
  });

  /** Net pay as the payroll rules worked it out (before any hand edit). */
  protected readonly calculatedNet = computed(() => {
    const sum = (fields: IEditPayslipField[]): number =>
      fields.reduce((total, f) => total + this.calculatedOf(f), 0);
    return (
      sum(this.earningFields) + this.holidayBonus() - sum(this.deductionFields)
    );
  });

  ngOnInit(): void {
    const p = this.payslip();
    const defaults = Object.fromEntries(
      EDIT_PAYSLIP_FIELDS.map(f => [f.key, Number(p?.[f.key] ?? 0)])
    ) as Record<TEditPayslipAmountKey, number>;

    this.form = this.formService.createForm<IEditPayslipUIFormDto>(
      EDIT_PAYSLIP_FORM_CONFIG,
      {
        destroyRef: this.destroyRef,
        defaultValues: { ...defaults, remarks: null },
      }
    );

    this.amounts.set(defaults);
    this.form.formGroup.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.amounts.set(this.readAmounts()));
  }

  protected fieldConfig(field: IEditPayslipField): IInputFieldsConfig {
    return this.form.fieldConfigs[field.key];
  }

  protected isVisible(field: IEditPayslipField): boolean {
    if (!field.hideIfZero) {
      return true;
    }
    return Number(this.payslip()?.[field.key] ?? 0) > 0 || this.isEdited(field);
  }

  protected isEdited(field: IEditPayslipField): boolean {
    return !!this.payslip()?.manualOverrides?.[field.key];
  }

  protected calculatedValue(field: IEditPayslipField): number | null {
    return this.payslip()?.manualOverrides?.[field.key]?.original ?? null;
  }

  /** Rules amount: the pre-edit value when edited, otherwise the saved one. */
  protected calculatedOf(field: IEditPayslipField): number {
    return this.calculatedValue(field) ?? this.savedValue(field);
  }

  /** Typed amount differs from what the rules worked out. */
  protected isOffCalculated(field: IEditPayslipField): boolean {
    return Number(this.amounts()[field.key] ?? 0) !== this.calculatedOf(field);
  }

  protected savedValue(field: IEditPayslipField): number {
    return Number(this.payslip()?.[field.key] ?? 0);
  }

  /** Typed amount minus the saved one. */
  protected fieldDelta(field: IEditPayslipField): number {
    return Number(this.amounts()[field.key] ?? 0) - this.savedValue(field);
  }

  /** Back to the saved amount. */
  protected resetField(field: IEditPayslipField): void {
    this.setAmount(field, this.savedValue(field));
  }

  /** Back to the amount the payroll rules worked out. */
  protected useCalculated(field: IEditPayslipField): void {
    const calculated = this.calculatedValue(field);
    if (calculated !== null) {
      this.setAmount(field, calculated);
    }
  }

  private setAmount(field: IEditPayslipField, value: number): void {
    const control = this.form.formGroup.get(field.key);
    control?.setValue(value);
    control?.markAsDirty();
  }

  onDialogAccept(): void {
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    const p = this.payslip();
    if (!p?.id) {
      this.isSubmitting.set(false);
      return;
    }

    const patch = this.changedAmounts();
    const remarks = this.form.getData().remarks?.trim();
    if (!Object.keys(patch).length && !remarks) {
      this.isSubmitting.set(false);
      this.notificationService.info(
        PAYROLL_MESSAGES.VALIDATION.PAYSLIP_NO_CHANGES
      );
      return;
    }
    if (remarks) {
      patch.remarks = remarks;
    }

    this.form.disable();
    this.payrollService
      .patchPayslip(p.id, patch)
      .pipe(
        finalize(() => {
          this.isSubmitting.set(false);
          this.form.enable();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.notificationService.success(
            PAYROLL_MESSAGES.SUCCESS.PAYSLIP_UPDATED
          );
          this.onSuccess()();
          this.confirmationDialogService.closeDialog();
        },
        error: error => {
          this.logger.error(
            PAYROLL_MESSAGES.ERROR.PAYSLIP_UPDATE_FAILED,
            error
          );
        },
      });
  }

  private readAmounts(): Partial<Record<TEditPayslipAmountKey, number>> {
    const raw = this.form.formGroup.getRawValue() as IEditPayslipUIFormDto;
    return Object.fromEntries(
      EDIT_PAYSLIP_FIELDS.map(f => [f.key, Number(raw[f.key] ?? 0)])
    );
  }

  /** Only amounts that differ from the saved payslip (each sent one is recorded as an edit). */
  private changedAmounts(): IPayslipPatchRequestDto {
    const values = this.readAmounts();
    const p = this.payslip();
    const patch: IPayslipPatchRequestDto = {};
    for (const f of EDIT_PAYSLIP_FIELDS) {
      const value = Number(values[f.key] ?? 0);
      if (value !== Number(p?.[f.key] ?? 0)) {
        patch[f.key] = value;
      }
    }
    return patch;
  }
}
