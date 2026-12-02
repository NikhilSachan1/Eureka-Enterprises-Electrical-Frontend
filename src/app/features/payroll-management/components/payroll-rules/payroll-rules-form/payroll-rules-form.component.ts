import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, map, Observable, startWith } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import { IPayrollRules } from '@features/payroll-management/types/payroll.dto';
import { PayrollRulesPreviewComponent } from '@features/payroll-management/shared/components/payroll-rules-preview/payroll-rules-preview.component';
import { PAYROLL_RULES_FORM_PREVIEW_SUBTITLE } from '@features/payroll-management/config/payroll-rules-view.config';
import {
  IPayrollRulesFormSource,
  IPayrollRulesUiFormDto,
} from '@features/payroll-management/types/payroll.interface';
import { PAYROLL_RULES_FORM_CONFIG } from '@features/payroll-management/config/form/payroll-rules.config';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { IPageHeaderConfig } from '@shared/types';
import { transformDateFormat } from '@shared/utility';
import {
  describeSplitSlabProblems,
  formValuesToRules,
  rulesToFormValues,
} from '@features/payroll-management/shared/utils/payroll-rules.util';

@Component({
  selector: 'app-payroll-rules-form',
  imports: [
    ReactiveFormsModule,
    PageHeaderComponent,
    InputFieldComponent,
    ButtonComponent,
    PayrollRulesPreviewComponent,
  ],
  templateUrl: './payroll-rules-form.component.html',
  styleUrl: './payroll-rules-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PayrollRulesFormComponent
  extends FormBase<IPayrollRulesUiFormDto>
  implements OnInit
{
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly payrollService = inject(PayrollService);

  protected readonly editId = this.route.snapshot.paramMap.get('id');
  private readonly fromId = this.route.snapshot.queryParamMap.get('from');

  protected readonly loading = signal(true);
  protected readonly sourceDate = signal<string | null>(null);
  protected readonly slabProblems = signal<string[]>([]);
  /** Rules as currently typed in the form, for the live preview. */
  protected readonly previewRules = signal<IPayrollRules | null>(null);
  protected readonly previewSubtitle = PAYROLL_RULES_FORM_PREVIEW_SUBTITLE;

  /** Keeps any rule sections this form does not edit. */
  private baseRules: IPayrollRules | null = null;
  private initialValues: IPayrollRulesUiFormDto | null = null;

  protected readonly pageHeaderConfig = computed<Partial<IPageHeaderConfig>>(
    () => ({
      title: this.editId
        ? 'Edit Payroll Rules Version'
        : 'New Payroll Rules Version',
      subtitle: this.editId
        ? 'Only a version that has not started and no payroll has used can be edited'
        : 'Starts on its effective date and runs until the next version starts',
      showGoBackButton: true,
    })
  );

  /** Fetches only what the form starts from: the version being edited or copied, else the current rules. */
  ngOnInit(): void {
    const sourceId = this.editId ?? this.fromId;
    const source$: Observable<IPayrollRulesFormSource> = sourceId
      ? this.payrollService.getPayrollRulesVersion(sourceId)
      : this.payrollService
          .getPayrollRules()
          .pipe(map(current => ({ ...current, editable: false })));
    source$
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: source => this.buildForm(source),
        error: () => this.buildForm(null),
      });
  }

  protected onReset(): void {
    this.confirmResetSingleForm(() => {
      this.onResetSingleForm(this.initialValues ?? {});
      this.slabProblems.set([]);
    });
  }

  protected override handleSubmit(): void {
    const values = this.form.getRawData();
    const rules = formValuesToRules(values, this.baseRules);
    const problems = describeSplitSlabProblems(rules.salarySplit.slabs);
    this.slabProblems.set(problems);
    if (problems.length) {
      this.isSubmitting.set(false);
      return;
    }

    this.form.disable();
    this.payrollService
      .savePayrollRulesVersion(this.editId, {
        effectiveFrom: transformDateFormat(values.effectiveFrom as Date),
        rules,
      })
      .pipe(
        finalize(() => {
          this.isSubmitting.set(false);
          this.form.enable();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.notificationService.success(
          PAYROLL_MESSAGES.SUCCESS.RULES_VERSION_SAVED
        );
        void this.router.navigate([
          ROUTE_BASE_PATHS.PAYROLL,
          ROUTES.PAYROLL.RULES,
        ]);
      });
  }

  private buildForm(source: IPayrollRulesFormSource | null): void {
    const editing = this.editId ? source : null;
    if (this.editId && !editing?.editable) {
      this.notificationService.error(
        PAYROLL_MESSAGES.ERROR.RULES_VERSION_LOCKED
      );
      void this.router.navigate([
        ROUTE_BASE_PATHS.PAYROLL,
        ROUTES.PAYROLL.RULES,
      ]);
      return;
    }

    this.baseRules = source?.rules ?? null;
    if (!editing && source?.effectiveFrom) {
      this.sourceDate.set(source.effectiveFrom);
    }

    const effectiveFrom = editing?.effectiveFrom
      ? new Date(editing.effectiveFrom)
      : this.firstOfNextMonth();
    this.initialValues = source
      ? rulesToFormValues(source.rules, effectiveFrom)
      : null;

    this.form = this.formService.createForm<IPayrollRulesUiFormDto>(
      PAYROLL_RULES_FORM_CONFIG,
      {
        destroyRef: this.destroyRef,
        defaultValues: this.initialValues ?? { effectiveFrom },
      }
    );
    this.followFormForPreview();
  }

  /** Recomputes the preview rules on every form change. */
  private followFormForPreview(): void {
    this.form.formGroup.valueChanges
      .pipe(startWith(null), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.previewRules.set(
          formValuesToRules(this.form.getRawData(), this.baseRules)
        );
      });
  }

  private firstOfNextMonth(): Date {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth() + 1, 1);
  }
}
