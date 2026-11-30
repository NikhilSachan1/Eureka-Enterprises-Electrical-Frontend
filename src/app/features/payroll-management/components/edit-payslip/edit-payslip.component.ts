import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import {
  IPayslipGetBaseResponseDto,
  IPayslipPatchRequestDto,
} from '@features/payroll-management/types/payroll.dto';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import {
  EDIT_PAYSLIP_FIELD_CONFIGS,
  EDIT_PAYSLIP_FIELDS,
  EDIT_PAYSLIP_SAVE_BUTTON,
} from '@features/payroll-management/config/form/edit-payslip.config';
import { APP_CONFIG } from '@core/config';
import { LoggerService } from '@core/services';
import { formatMonthYear } from '@shared/utility';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { NotificationService } from '@shared/services';

@Component({
  selector: 'app-edit-payslip',
  imports: [
    CurrencyPipe,
    ReactiveFormsModule,
    InputFieldComponent,
    ButtonComponent,
  ],
  templateUrl: './edit-payslip.component.html',
  styleUrl: './edit-payslip.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditPayslipComponent implements OnInit {
  protected readonly drawerData = inject(DRAWER_DATA) as {
    payslip: IPayslipGetBaseResponseDto;
    pfRate: number;
    esicRate: number;
    onSuccess: () => void;
  };
  private readonly payrollService = inject(PayrollService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly logger = inject(LoggerService);
  private readonly fb = inject(FormBuilder);
  private readonly notificationService = inject(NotificationService);

  protected readonly currencyFormat = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected readonly saving = signal(false);
  protected readonly fields = EDIT_PAYSLIP_FIELDS;
  protected readonly fieldConfigs = EDIT_PAYSLIP_FIELD_CONFIGS;
  protected readonly saveButton = EDIT_PAYSLIP_SAVE_BUTTON;

  protected form!: FormGroup;

  protected get payslip(): IPayslipGetBaseResponseDto {
    return this.drawerData.payslip;
  }

  protected get employeeName(): string {
    const { user } = this.payslip;
    return `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim();
  }

  protected get periodLabel(): string {
    return formatMonthYear(this.payslip.month, this.payslip.year);
  }

  protected get pfRate(): number {
    return this.drawerData.pfRate;
  }

  protected get esicRate(): number {
    return this.drawerData.esicRate;
  }

  ngOnInit(): void {
    this.buildForm();
  }

  private buildForm(): void {
    const controls: Record<string, number> = {};
    for (const f of this.fields) {
      controls[f.key] = Number(this.payslip[f.key] ?? 0);
    }
    this.form = this.fb.group(controls);

    this.form.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this._gross.set(this.calcGross()));
  }

  protected isOverridden(key: string): boolean {
    return !!this.payslip.manualOverrides?.[key];
  }

  protected originalValue(key: string): number | null {
    return this.payslip.manualOverrides?.[key]?.original ?? null;
  }

  protected shouldShow(key: string): boolean {
    const field = this.fields.find(f => f.key === key);
    if (!field?.hideIfZero) {
      return true;
    }
    const v = Number(this.payslip[key] ?? 0);
    return v > 0 || this.isOverridden(key);
  }

  private readonly _gross = signal(0);

  protected readonly grossEarnings = computed(() => {
    if (!this.form) {
      return 0;
    }
    return this.calcGross();
  });

  protected readonly totalDeductions = computed(() => {
    if (!this.form) {
      return 0;
    }
    return this.calcDeductions();
  });

  protected readonly netPayable = computed(
    () => this.calcGross() - this.calcDeductions()
  );

  private calcGross(): number {
    if (!this.form) {
      return 0;
    }
    const v = this.form.value;
    return (
      (v['basicProrated'] ?? 0) +
      (v['hraProrated'] ?? 0) +
      (v['conveyanceAllowanceProrated'] ?? 0) +
      (v['medicalAllowanceProrated'] ?? 0) +
      (v['specialAllowanceProrated'] ?? 0) +
      (v['holidayBonus'] ?? 0)
    );
  }

  private calcDeductions(): number {
    if (!this.form) {
      return 0;
    }
    const v = this.form.value;
    return (v['employeePf'] ?? 0) + (v['esic'] ?? 0) + (v['lopAmount'] ?? 0);
  }

  protected save(): void {
    if (this.form.invalid || this.saving()) {
      return;
    }
    this.saving.set(true);

    const patch: IPayslipPatchRequestDto = {};
    for (const f of this.fields) {
      const val = this.form.value[f.key];
      if (val !== null && val !== undefined) {
        (patch as Record<string, number>)[f.key] = Number(val);
      }
    }

    this.payrollService
      .patchPayslip(this.payslip.id, patch)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.notificationService.success(
            PAYROLL_MESSAGES.SUCCESS.PAYSLIP_UPDATED
          );
          this.drawerData.onSuccess?.();
        },
        error: err => {
          this.saving.set(false);
          this.logger.error(PAYROLL_MESSAGES.ERROR.PAYSLIP_UPDATE_FAILED, err);
        },
      });
  }
}
