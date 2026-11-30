import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import {
  FormArray,
  FormGroup,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { finalize, map } from 'rxjs';
import { DatePicker } from 'primeng/datepicker';
import { InputNumber } from 'primeng/inputnumber';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import {
  IPayrollRules,
  IPayrollRulesVersion,
} from '@features/payroll-management/types/payroll.dto';
import {
  IPayrollRulesForm,
  ISalarySplitSlabForm,
} from '@features/payroll-management/types/payroll.interface';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import { NotificationService } from '@shared/services';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { IPageHeaderConfig } from '@shared/types';
import { transformDateFormat } from '@shared/utility';
import { APP_CONFIG } from '@core/config';

@Component({
  selector: 'app-payroll-rules-form',
  imports: [
    ReactiveFormsModule,
    PageHeaderComponent,
    DatePicker,
    InputNumber,
    ToggleSwitch,
  ],
  templateUrl: './payroll-rules-form.component.html',
  styleUrl: './payroll-rules-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PayrollRulesFormComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly payrollService = inject(PayrollService);
  private readonly notificationService = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly editId = this.route.snapshot.paramMap.get('id');
  private readonly fromId = this.route.snapshot.queryParamMap.get('from');

  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly submitted = signal(false);
  protected readonly sourceLabel = signal<string | null>(null);
  protected readonly currency = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected readonly minDate = new Date(new Date().setHours(0, 0, 0, 0));

  /** Keeps any rule sections this form does not edit. */
  private baseRules: IPayrollRules | null = null;

  protected readonly form: FormGroup<IPayrollRulesForm> = this.fb.group({
    effectiveFrom: this.fb.control<Date | null>(null, Validators.required),
    pf: this.fb.group({
      enabled: this.fb.control(true),
      employeeRate: this.fb.control(0, this.percentValidators()),
      employerEpfRate: this.fb.control(0, this.percentValidators()),
      employerEpsRate: this.fb.control(0, this.percentValidators()),
      wageCeiling: this.fb.control(0, [Validators.required, Validators.min(0)]),
      epsWageCeiling: this.fb.control(0, [
        Validators.required,
        Validators.min(0),
      ]),
    }),
    esic: this.fb.group({
      enabled: this.fb.control(true),
      employeeRate: this.fb.control(0, this.percentValidators()),
      employerRate: this.fb.control(0, this.percentValidators()),
      grossThreshold: this.fb.control(0, [
        Validators.required,
        Validators.min(0),
      ]),
    }),
    slabs: this.fb.array<FormGroup<ISalarySplitSlabForm>>([]),
  });

  private readonly formValue = toSignal(
    this.form.valueChanges.pipe(map(() => this.form.getRawValue())),
    { initialValue: this.form.getRawValue() }
  );

  /** Basic + HRA + Special of each slab. */
  protected readonly slabTotals = computed(() =>
    this.formValue().slabs.map(
      s =>
        (s.basicPercent ?? 0) +
        (s.hraPercent ?? 0) +
        (s.specialAllowancePercent ?? 0)
    )
  );

  protected readonly slabProblems = computed(() => {
    const { slabs } = this.formValue();
    const problems: string[] = [];
    let previous = 0;
    slabs.forEach((slab, i) => {
      const last = i === slabs.length - 1;
      if (!last && (slab.upTo === null || slab.upTo <= previous)) {
        problems.push(
          `Slab ${i + 1}: "up to" must be more than ₹${previous.toLocaleString('en-IN')}`
        );
      }
      if (!last && slab.upTo !== null) {
        previous = slab.upTo;
      }
      if (Math.abs(this.slabTotals()[i] - 100) > 0.001) {
        problems.push(`Slab ${i + 1}: Basic + HRA + Special must be 100%`);
      }
    });
    return problems;
  });

  protected readonly pageHeaderConfig = computed<IPageHeaderConfig>(() => ({
    title: this.editId
      ? 'Edit Payroll Rules Version'
      : 'New Payroll Rules Version',
    subtitle: this.editId
      ? 'Only a version that has not started and no payroll has used can be edited'
      : 'Starts on its effective date and runs until the next version starts',
    showGoBackButton: true,
  }));

  protected get slabs(): FormArray<FormGroup<ISalarySplitSlabForm>> {
    return this.form.controls.slabs;
  }

  ngOnInit(): void {
    this.payrollService
      .getPayrollRulesVersions()
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(versions => this.prefill(versions));
  }

  protected addSlab(): void {
    const index = Math.max(this.slabs.length - 1, 0);
    const before =
      index > 0 ? this.slabs.at(index - 1).getRawValue().upTo : null;
    const template = this.slabs.at(index)?.getRawValue();
    this.slabs.insert(
      index,
      this.createSlab({
        upTo: (before ?? 0) + 10000,
        basicPercent: template?.basicPercent ?? 50,
        hraPercent: template?.hraPercent ?? 25,
        specialAllowancePercent: template?.specialAllowancePercent ?? 25,
      })
    );
  }

  protected removeSlab(index: number): void {
    if (index < this.slabs.length - 1) {
      this.slabs.removeAt(index);
    }
  }

  protected previousUpTo(index: number): number | null {
    return index > 0 ? (this.formValue().slabs[index - 1]?.upTo ?? null) : null;
  }

  protected save(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid || this.slabProblems().length) {
      return;
    }

    const value = this.form.getRawValue();
    const payload = {
      effectiveFrom: transformDateFormat(value.effectiveFrom as Date),
      rules: {
        ...(this.baseRules ?? {}),
        pf: value.pf,
        esic: value.esic,
        salarySplit: {
          slabs: value.slabs.map((slab, i) => ({
            ...slab,
            upTo: i === value.slabs.length - 1 ? null : slab.upTo,
          })),
        },
      },
    };

    this.saving.set(true);
    this.payrollService
      .savePayrollRulesVersion(this.editId, payload)
      .pipe(
        finalize(() => this.saving.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.notificationService.success(
          PAYROLL_MESSAGES.SUCCESS.RULES_VERSION_SAVED
        );
        this.goBack();
      });
  }

  protected goBack(): void {
    void this.router.navigate([ROUTE_BASE_PATHS.PAYROLL, ROUTES.PAYROLL.RULES]);
  }

  private prefill(versions: IPayrollRulesVersion[]): void {
    const editing = this.editId
      ? versions.find(v => v.id === this.editId)
      : undefined;
    if (this.editId && !editing?.editable) {
      this.notificationService.error(
        PAYROLL_MESSAGES.ERROR.RULES_VERSION_LOCKED
      );
      this.goBack();
      return;
    }

    const source =
      editing ??
      versions.find(v => v.id === this.fromId) ??
      versions.find(v => v.status === 'CURRENT') ??
      versions[0];
    if (!source) {
      this.addSlab();
      return;
    }

    this.baseRules = source.rules;
    if (!editing && source.effectiveFrom) {
      this.sourceLabel.set(source.effectiveFrom);
    }
    const { pf, esic, salarySplit } = source.rules;
    this.form.patchValue({
      effectiveFrom: editing?.effectiveFrom
        ? new Date(editing.effectiveFrom)
        : this.firstOfNextMonth(),
      pf,
      esic,
    });
    this.slabs.clear();
    salarySplit.slabs.forEach(slab => this.slabs.push(this.createSlab(slab)));
  }

  private createSlab(
    slab: IPayrollRules['salarySplit']['slabs'][number]
  ): FormGroup<ISalarySplitSlabForm> {
    return this.fb.group({
      upTo: this.fb.control<number | null>(slab.upTo),
      basicPercent: this.fb.control(
        slab.basicPercent,
        this.percentValidators()
      ),
      hraPercent: this.fb.control(slab.hraPercent, this.percentValidators()),
      specialAllowancePercent: this.fb.control(
        slab.specialAllowancePercent,
        this.percentValidators()
      ),
    });
  }

  private percentValidators(): ValidatorFn[] {
    return [Validators.required, Validators.min(0), Validators.max(100)];
  }

  private firstOfNextMonth(): Date {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth() + 1, 1);
  }
}
