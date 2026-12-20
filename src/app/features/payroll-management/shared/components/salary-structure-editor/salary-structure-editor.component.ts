import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  OnInit,
  signal,
  untracked,
} from '@angular/core';
import { CurrencyPipe, DecimalPipe, NgTemplateOutlet } from '@angular/common';
import { FormGroup, FormsModule } from '@angular/forms';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { InputNumberModule } from 'primeng/inputnumber';
import { catchError, map, of } from 'rxjs';
import { APP_CONFIG } from '@core/config/app.config';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { IInputFieldsConfig } from '@shared/types';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import { SALARY_SPLIT_PARTS } from '@features/payroll-management/constants';
import { INCREMENT_PERCENT_FIELD_CONFIG } from '@features/payroll-management/config/form/salary-structure-editor.config';
import {
  IEarningsFromGross,
  ISalarySplitPercents,
  ISalarySplitRow,
  ISalaryStatementLine,
  TSalarySplitPart,
} from '@features/payroll-management/types/payroll.interface';
import {
  calculateEarningsFromGross,
  describeEsicRule,
  describePfRule,
  estimateSalary,
  sameEarnings,
  salarySplitBand,
  salarySplitSlab,
  splitGross,
  toRupees,
} from '@features/payroll-management/shared/utils/salary-calculation.util';

/**
 * Salary structure being set, laid out like the salary annexure: gross, its split into Basic /
 * HRA / Special Allowance in % of gross (as per the payroll rules unless changed), then PF / ESIC,
 * take-home and CTC worked out from the payroll rules. The amounts are written to the form's
 * basicSalary / hra / specialAllowance controls, which nobody types into.
 */
@Component({
  selector: 'app-salary-structure-editor',
  imports: [
    CurrencyPipe,
    DecimalPipe,
    NgTemplateOutlet,
    FormsModule,
    InputNumberModule,
    InputFieldComponent,
  ],
  templateUrl: './salary-structure-editor.component.html',
  styleUrl: './salary-structure-editor.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SalaryStructureEditorComponent implements OnInit {
  private readonly payrollService = inject(PayrollService);
  private readonly destroyRef = inject(DestroyRef);

  /** Form holding grossSalary, basicSalary, hra, specialAllowance and pfApplicable. */
  readonly formGroup = input.required<FormGroup>();
  readonly grossFieldConfig = input.required<IInputFieldsConfig>();
  /** Title, payroll-rules chip and hint above the statement (off where the page already has a heading). */
  readonly showHeader = input(true);
  /** Increment page: shows the current gross and an "Increment %" box before the new gross. */
  readonly incrementMode = input(false);
  /** Increment: gross of the salary being revised (null until an employee is picked). */
  readonly previousGross = input<number | null>(null);

  protected readonly currencyCode = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected readonly locale = APP_CONFIG.NUMBER_FORMATS.LOCALE;

  /** undefined while loading, null when they could not be read. */
  private readonly rules = toSignal(
    this.payrollService.getPayrollRules().pipe(
      map(response => response.rules),
      catchError(() => of(null))
    ),
    { initialValue: undefined }
  );

  protected readonly gross = signal(0);
  private readonly pfApplicable = signal(true);
  /** % changed by hand; null follows the payroll rules for the gross. */
  private readonly custom = signal<ISalarySplitPercents | null>(null);
  /** Amounts put in the form from outside (saved salary, prefill, reset), to be read as a split. */
  private readonly incoming = signal<IEarningsFromGross | null>(null);
  private lastWritten: IEarningsFromGross | null = null;

  /** Last Increment % typed and the gross it gave (kept as typed while that gross stands). */
  private readonly typedIncrement = signal<{
    percent: number;
    gross: number;
  } | null>(null);

  /** Increment % chosen, kept across employees: typed before one is picked, it applies on pick. */
  private readonly wantedPercent = signal<number | null>(null);
  private lastPreviousGross = 0;

  /** % the new gross is above (or below) the current one. */
  protected readonly incrementPercent = computed(() => {
    const previous = this.previousGross() ?? 0;
    const gross = this.gross();
    const typed = this.typedIncrement();
    if (previous <= 0) {
      return this.wantedPercent();
    }
    if (typed?.gross === gross) {
      return typed.percent;
    }
    return previous > 0 && gross > 0
      ? Math.round(((gross - previous) / previous) * 10000) / 100
      : null;
  });

  /** Increment % box with the monthly rise under it. */
  protected readonly incrementFieldConfig = INCREMENT_PERCENT_FIELD_CONFIG;

  protected readonly rulesMissing = computed(() => this.rules() === null);

  private readonly slab = computed(() =>
    salarySplitSlab(this.gross(), this.rules() ?? null)
  );

  private readonly percents = computed<ISalarySplitPercents>(() => {
    const slab = this.slab();
    return (
      this.custom() ?? {
        basicPercent: slab?.basicPercent ?? 0,
        hraPercent: slab?.hraPercent ?? 0,
      }
    );
  });

  private readonly amounts = computed(() =>
    splitGross(this.gross(), this.percents())
  );

  protected readonly isCustom = computed(() => this.custom() !== null);

  protected readonly rows = computed<ISalarySplitRow[]>(() => {
    const { basicPercent, hraPercent } = this.percents();
    const amounts = this.amounts();
    const slab = this.slab();
    const percent: Record<TSalarySplitPart, number> = {
      basicSalary: basicPercent,
      hra: hraPercent,
      specialAllowance: Math.max(100 - basicPercent - hraPercent, 0),
    };
    const rulePercent: Record<TSalarySplitPart, number | null> = {
      basicSalary: slab?.basicPercent ?? null,
      hra: slab?.hraPercent ?? null,
      specialAllowance: slab?.specialAllowancePercent ?? null,
    };
    return SALARY_SPLIT_PARTS.map(part => ({
      ...part,
      percent: percent[part.key],
      amount: amounts[part.key],
      rulePercent: rulePercent[part.key],
      max: part.key === 'hra' ? 100 - basicPercent : 100,
    }));
  });

  /** Full month under the payroll rules: PF, ESIC, take-home, employer share and CTC. */
  protected readonly estimate = computed(() =>
    estimateSalary(this.salaryFields(), this.rules() ?? null)
  );

  protected readonly deductionLines = computed<ISalaryStatementLine[]>(() => {
    const estimate = this.estimate();
    const rules = this.rules() ?? null;
    return [
      {
        label: 'Provident Fund (PF)',
        rule: describePfRule(this.salaryFields(), rules),
        monthly: estimate.employeePf,
      },
      {
        label: 'ESIC',
        rule: describeEsicRule(this.salaryFields().basic, rules),
        monthly: estimate.esic,
      },
    ];
  });

  protected readonly employerLines = computed<ISalaryStatementLine[]>(() => {
    const estimate = this.estimate();
    const rules = this.rules() ?? null;
    return [
      {
        label: 'Employer PF',
        rule: describePfRule(this.salaryFields(), rules, 'employer'),
        monthly: estimate.employerPf,
      },
      {
        label: 'Employer ESIC',
        rule: describeEsicRule(this.salaryFields().basic, rules, 'employer'),
        monthly: estimate.employerEsic,
      },
    ];
  });

  private readonly salaryFields = computed(() => {
    const { basicSalary, hra, specialAllowance } = this.amounts();
    return {
      basic: basicSalary,
      hra,
      specialAllowance,
      pfApplicable: this.pfApplicable(),
    };
  });

  /** "70 / 15 / 15 for gross up to ₹30,000": the payroll rules' split for this gross. */
  protected readonly rulesSplit = computed(() => {
    const slab = this.slab();
    if (!slab) {
      return '';
    }
    const band = salarySplitBand(this.gross(), this.rules() ?? null);
    const split = `${slab.basicPercent} / ${slab.hraPercent} / ${slab.specialAllowancePercent}`;
    return band ? `${split} for ${band}` : split;
  });

  constructor() {
    // Amounts from outside become the split they were made with: the rules' or a custom one.
    effect(() => {
      const amounts = this.incoming();
      const rules = this.rules();
      if (!amounts || rules === undefined) {
        return;
      }
      untracked(() => {
        // The gross these amounts were made with (an increment may already have moved the box on).
        const gross =
          amounts.basicSalary + amounts.hra + amounts.specialAllowance;
        const byRules = rules ? calculateEarningsFromGross(gross, rules) : null;
        const empty = gross <= 0;
        this.custom.set(
          empty || sameEarnings(amounts, byRules)
            ? null
            : {
                basicPercent: (amounts.basicSalary / gross) * 100,
                hraPercent: (amounts.hra / gross) * 100,
              }
        );
        this.lastWritten = amounts;
        this.incoming.set(null);
      });
    });

    // Increment: a picked employee's gross gets the chosen %; editing the gross updates the %.
    effect(() => {
      const previous = this.previousGross() ?? 0;
      const shown = this.incrementPercent();
      untracked(() => {
        if (previous !== this.lastPreviousGross) {
          const hadEmployee = this.lastPreviousGross > 0;
          this.lastPreviousGross = previous;
          const wanted = this.wantedPercent();
          if (previous > 0 && wanted) {
            this.applyIncrement(previous, wanted);
          } else if (previous <= 0 && hadEmployee) {
            this.wantedPercent.set(null);
          }
          return;
        }
        if (previous > 0 && shown !== null) {
          this.wantedPercent.set(shown);
        }
      });
    });

    // The worked-out amounts go into the form.
    effect(() => {
      const amounts = this.amounts();
      if (this.incoming() !== null || this.rules() === undefined) {
        return;
      }
      untracked(() => this.writeAmounts(amounts));
    });
  }

  ngOnInit(): void {
    const group = this.formGroup();
    this.readForm();
    group.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.readForm());
  }

  protected onPercentChange(
    part: TSalarySplitPart,
    value: number | null
  ): void {
    const typed = Math.min(Math.max(Number(value ?? 0), 0), 100);
    let { basicPercent, hraPercent } = this.percents();
    if (part === 'basicSalary') {
      basicPercent = typed;
      hraPercent = Math.min(hraPercent, 100 - basicPercent);
    } else {
      hraPercent = Math.min(typed, 100 - basicPercent);
    }
    const slab = this.slab();
    const matchesRules =
      slab?.basicPercent === basicPercent && slab.hraPercent === hraPercent;
    this.custom.set(matchesRules ? null : { basicPercent, hraPercent });
  }

  /** Increment % typed: the new gross is the current one raised by it. */
  protected onIncrementPercentChange(value: unknown): void {
    const percent =
      value === null || value === undefined || value === ''
        ? null
        : Number(value);
    if (Number.isNaN(percent) || percent === this.incrementPercent()) {
      return;
    }
    this.wantedPercent.set(percent);
    const previous = this.previousGross() ?? 0;
    if (previous > 0 && percent !== null) {
      this.applyIncrement(previous, percent);
    }
  }

  /** New gross = current gross raised by the %. */
  private applyIncrement(previous: number, percent: number): void {
    const gross = Math.max(Math.round(previous * (1 + percent / 100)), 0);
    this.typedIncrement.set({ percent, gross });
    const control = this.formGroup().get('grossSalary');
    control?.setValue(gross);
    control?.markAsDirty();
  }

  protected useRulesSplit(): void {
    this.custom.set(null);
  }

  private readForm(): void {
    const value = this.formGroup().getRawValue() as Record<string, unknown>;
    this.gross.set(toRupees(value['grossSalary']));
    this.pfApplicable.set(value['pfApplicable'] !== false);
    const amounts: IEarningsFromGross = {
      basicSalary: toRupees(value['basicSalary']),
      hra: toRupees(value['hra']),
      specialAllowance: toRupees(value['specialAllowance']),
    };
    if (!sameEarnings(amounts, this.lastWritten)) {
      this.incoming.set(amounts);
    }
  }

  private writeAmounts(amounts: IEarningsFromGross): void {
    this.lastWritten = amounts;
    const group = this.formGroup();
    const current = group.getRawValue() as Record<string, unknown>;
    const inForm: IEarningsFromGross = {
      basicSalary: toRupees(current['basicSalary']),
      hra: toRupees(current['hra']),
      specialAllowance: toRupees(current['specialAllowance']),
    };
    if (!sameEarnings(inForm, amounts)) {
      group.patchValue(amounts);
    }
  }
}
