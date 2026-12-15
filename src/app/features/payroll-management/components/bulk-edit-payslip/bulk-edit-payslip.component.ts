import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  LOCALE_ID,
  OnInit,
  signal,
} from '@angular/core';
import {
  CurrencyPipe,
  DatePipe,
  DecimalPipe,
  formatCurrency,
  getCurrencySymbol,
  NgTemplateOutlet,
} from '@angular/common';
import { FormArray, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import {
  IEnhancedForm,
  IInputFieldsConfig,
  IPageHeaderConfig,
} from '@shared/types';
import { formatMonthYear, getPayslipCutoffMaxDate } from '@shared/utility';
import { APP_CONFIG } from '@core/config';
import { AuthService } from '@features/auth-management/services/auth.service';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import {
  IPayslipBulkEditItemDto,
  IPayslipGetBaseResponseDto,
} from '@features/payroll-management/types/payroll.dto';
import { EPayslipStatus } from '@features/payroll-management/types/payroll.enum';
import {
  IBulkEditLockedPayslip,
  IBulkEditPayslipRowView,
  IBulkEditPayslipMonthFormDto,
  IBulkEditPayslipRates,
  IBulkEditPayslipRatesChanged,
  IBulkEditPayslipSlabView,
  IBulkEditPayslipSplit,
  TBulkEditPayslipSplitPart,
  IBulkEditPayslipRatesFormDto,
  IBulkEditPayslipRulesInfo,
  IBulkEditPayslipRow,
  IBulkEditPayslipSheetRow,
  IBulkEditPayslipSummary,
  IBulkEditPayslipUIFormDto,
  IEditPayslipField,
  TBulkEditPayslipFilter,
  TEditPayslipAmountKey,
} from '@features/payroll-management/types/payroll.interface';
import { EDIT_PAYSLIP_FIELDS } from '@features/payroll-management/config/form/edit-payslip.config';
import {
  BULK_EDIT_PAYSLIP_DEDUCTION_KEYS,
  BULK_EDIT_PAYSLIP_DISCARD_BUTTON,
  BULK_EDIT_PAYSLIP_FILTERS,
  BULK_EDIT_PAYSLIP_MONTH_FORM_CONFIG,
  BULK_EDIT_PAYSLIP_PAGE_SIZE,
  BULK_EDIT_PAYSLIP_SPLIT_KEYS,
  BULK_EDIT_PAYSLIP_SPLIT_PARTS,
  bulkEditSplitKey,
  buildBulkEditPayslipRatesFormConfig,
  BULK_EDIT_PAYSLIP_SAVE_BUTTON,
  buildBulkEditPayslipFormConfig,
} from '@features/payroll-management/config/form/bulk-edit-payslip.config';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import { payslipEditBlockReason } from '@features/payroll-management/shared/utils/payslip-action.util';

/**
 * Bulk edit page: pick a month and every DRAFT payslip of it is one row of a spreadsheet,
 * one column per salary component, grouped as earnings / deductions with gross and net
 * worked out live. Changed cells are tinted, cells edited on an earlier save carry a marker,
 * Enter / arrow keys move down and up a column as in Excel and Esc puts a cell back.
 * Payslips that cannot be edited (approved, paid, your own) are listed with the reason.
 * Only changed amounts are sent, with one reason for all.
 */
@Component({
  selector: 'app-bulk-edit-payslip',
  imports: [
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    NgTemplateOutlet,
    ReactiveFormsModule,
    InputNumberModule,
    InputTextModule,
    TooltipModule,
    InputFieldComponent,
    PageHeaderComponent,
    ButtonComponent,
  ],
  templateUrl: './bulk-edit-payslip.component.html',
  styleUrls: [
    './bulk-edit-payslip.component.scss',
    './bulk-edit-payslip-panels.component.scss',
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BulkEditPayslipComponent
  extends FormBase<IBulkEditPayslipUIFormDto>
  implements OnInit
{
  private readonly payrollService = inject(PayrollService);
  private readonly authService = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly locale = inject(LOCALE_ID);

  protected readonly currencyFormat = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected readonly dateFormat = APP_CONFIG.DATE_FORMATS.DEFAULT;
  protected readonly numberLocale = APP_CONFIG.NUMBER_FORMATS.LOCALE;
  /** Amounts in rupees and paise: 1,23,456.00 */
  protected readonly amountFormat = APP_CONFIG.NUMBER_FORMATS.WITH_DECIMALS;
  protected readonly saveButton = BULK_EDIT_PAYSLIP_SAVE_BUTTON;
  protected readonly discardButton = BULK_EDIT_PAYSLIP_DISCARD_BUTTON;
  protected readonly filterOptions = BULK_EDIT_PAYSLIP_FILTERS;
  protected readonly splitParts = BULK_EDIT_PAYSLIP_SPLIT_PARTS;
  /** Cells that, once typed, keep their amount when a rate or the split changes. */
  private readonly manualKeys = [
    ...BULK_EDIT_PAYSLIP_SPLIT_KEYS,
    ...BULK_EDIT_PAYSLIP_DEDUCTION_KEYS,
  ];
  private readonly earningKeys = EDIT_PAYSLIP_FIELDS.filter(
    f => f.section === 'earnings'
  ).map(f => f.key);

  protected readonly pageHeaderConfig: Partial<IPageHeaderConfig> = {
    title: PAYROLL_MESSAGES.PAGE_HEADER.BULK_EDIT_PAYSLIPS_TITLE,
    subtitle: PAYROLL_MESSAGES.PAGE_HEADER.BULK_EDIT_PAYSLIPS_SUBTITLE,
    showGoBackButton: true,
  };

  protected monthForm!: IEnhancedForm<IBulkEditPayslipMonthFormDto>;

  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly month = signal<Date | null>(null);
  protected readonly monthLabel = computed(() => {
    const month = this.month();
    return month
      ? formatMonthYear(month.getMonth() + 1, month.getFullYear())
      : '';
  });

  /** Draft payslips of the month, in form-array order. */
  protected readonly rows = signal<IBulkEditPayslipRow[]>([]);
  protected readonly locked = signal<IBulkEditLockedPayslip[]>([]);
  protected readonly lockedOpen = signal(false);

  /** Salary components with an amount on any payslip of the month. */
  protected readonly columns = signal<IEditPayslipField[]>([]);
  protected readonly earningColumns = computed(() =>
    this.columns().filter(c => c.section === 'earnings')
  );
  protected readonly deductionColumns = computed(() =>
    this.columns().filter(c => c.section === 'deductions')
  );
  /** Holiday work pay is part of gross but not editable here: shown only when someone has it. */
  protected readonly showHolidayColumn = computed(() =>
    this.rows().some(r => r.holidayBonus > 0)
  );
  /** Every column of the sheet: employee, earnings (+ holiday) + gross, deductions, net, undo. */
  protected readonly totalColumnCount = computed(
    () => this.columns().length + (this.showHolidayColumn() ? 1 : 0) + 6
  );

  /** One form group per row, same order as `rows`. */
  protected readonly itemGroups = signal<FormGroup[]>([]);

  /** Cells take typing only while this is on; otherwise the sheet follows the rules card. */
  protected readonly editMode = signal(false);

  protected readonly search = signal('');
  protected readonly filter = signal<TBulkEditPayslipFilter>('all');

  /** Sheet values as typed, kept in a signal so everything follows typing. */
  private readonly sheet = signal<IBulkEditPayslipSheetRow[]>([]);

  // ── PF / ESIC rates on top of the sheet ──

  protected ratesForm!: IEnhancedForm<IBulkEditPayslipRatesFormDto>;
  /** Rates as typed on top of the sheet (null until one is touched). */
  private readonly rates = signal<IBulkEditPayslipRates | null>(null);
  /** PF / ESIC cells typed by hand ("index:key"): they keep their amount when a rate changes. */
  private readonly manualCells = signal<ReadonlySet<string>>(new Set());
  /** Set while rows are put back, so PF / ESIC are not recalculated on the way. */
  private restoring = false;

  /** Rules the month was worked out with: the version most of its payslips used. */
  protected readonly rulesInfo = computed<IBulkEditPayslipRulesInfo | null>(
    () => {
      const rows = this.rows();
      const uses = new Map<
        string,
        { row: IBulkEditPayslipRow; count: number }
      >();
      for (const row of rows) {
        if (row.rules && row.rulesVersionId) {
          const use = uses.get(row.rulesVersionId);
          uses.set(row.rulesVersionId, {
            row: use?.row ?? row,
            count: (use?.count ?? 0) + 1,
          });
        }
      }
      const main = [...uses.values()].sort((a, b) => b.count - a.count)[0];
      const rules = main?.row.rules;
      if (!rules) {
        return null;
      }
      const { slabs } = rules.salarySplit;
      return {
        rates: {
          pfRate: rules.pf.employeeRate,
          pfWageCeiling: rules.pf.wageCeiling,
          esicRate: rules.esic.employeeRate,
          split: slabs.map(slab => ({
            basicPercent: slab.basicPercent,
            hraPercent: slab.hraPercent,
            specialAllowancePercent: slab.specialAllowancePercent,
          })),
        },
        slabLimits: slabs.map(slab => slab.upTo),
        effectiveFrom: main.row.rulesFrom,
        mixedVersions: uses.size > 1,
        pfCount: rows.filter(r => r.pfShare > 0).length,
        esicCount: rows.filter(r => r.esicApplicable).length,
      };
    }
  );

  /** Rates in use on the sheet: as typed, else the rules ones. */
  protected readonly sheetRates = computed(
    () => this.rates() ?? this.rulesInfo()?.rates ?? null
  );

  /** Which rates differ from the rules for this month. */
  protected readonly ratesChanged = computed<IBulkEditPayslipRatesChanged>(
    () => {
      const base = this.rulesInfo()?.rates;
      const current = this.rates();
      if (!base || !current) {
        return {
          pfRate: false,
          pfWageCeiling: false,
          esicRate: false,
          split: [],
        };
      }
      return {
        pfRate: current.pfRate !== base.pfRate,
        pfWageCeiling: current.pfWageCeiling !== base.pfWageCeiling,
        esicRate: current.esicRate !== base.esicRate,
        split: base.split.map(
          (rule, i) => !this.sameSplit(rule, current.split[i] ?? rule)
        ),
      };
    }
  );

  protected readonly hasRateChanges = computed(() => {
    const changed = this.ratesChanged();
    return (
      changed.pfRate ||
      changed.pfWageCeiling ||
      changed.esicRate ||
      changed.split.some(Boolean)
    );
  });

  /** Rates form as typed (the split totals follow typing, valid or not). */
  private readonly ratesValue = signal<IBulkEditPayslipRatesFormDto | null>(
    null
  );

  /** Salary split slabs as the rules card lists them, with the typed total. */
  protected readonly slabViews = computed<IBulkEditPayslipSlabView[]>(() => {
    const info = this.rulesInfo();
    const value = this.ratesValue();
    if (!info) {
      return [];
    }
    const changed = this.ratesChanged();
    return info.slabLimits.map((upTo, index) => {
      const parts = BULK_EDIT_PAYSLIP_SPLIT_PARTS.map(({ part }) => {
        const typed = value?.[bulkEditSplitKey(index, part)];
        return typeof typed === 'number' ? typed : null;
      });
      const total = parts.reduce<number>((sum, part) => sum + (part ?? 0), 0);
      const before = index > 0 ? info.slabLimits[index - 1] : null;
      return {
        index,
        label: this.slabLabel(upTo, before),
        employees: this.rows().filter(r => this.slabOf(r) === index).length,
        total: Math.round(total * 100) / 100,
        valid:
          parts.every(part => part !== null) && Math.abs(total - 100) < 0.001,
        changed: !!changed.split[index],
        rule: info.rates.split[index],
      };
    });
  });

  protected readonly splitInvalid = computed(() =>
    this.slabViews().some(slab => !slab.valid)
  );

  protected readonly views = computed<IBulkEditPayslipRowView[]>(() => {
    const sheet = this.sheet();
    return this.rows().map((row, index) =>
      this.viewOf(row, sheet[index] ?? row.saved, index)
    );
  });

  protected readonly visibleViews = computed(() => {
    const term = this.search().trim().toLowerCase();
    const filter = this.filter();
    return this.views().filter(view => {
      if (filter === 'changed' && !view.changedCount) {
        return false;
      }
      if (filter === 'edited' && !view.editedBefore) {
        return false;
      }
      if (filter === 'differs' && !view.rulesDiff) {
        return false;
      }
      return (
        !term ||
        view.row.name.toLowerCase().includes(term) ||
        view.row.employeeId.toLowerCase().includes(term)
      );
    });
  });

  protected readonly filterCounts = computed<
    Record<TBulkEditPayslipFilter, number>
  >(() => {
    const views = this.views();
    return {
      all: views.length,
      changed: views.filter(v => v.changedCount > 0).length,
      edited: views.filter(v => v.editedBefore).length,
      differs: views.filter(v => v.rulesDiff !== 0).length,
    };
  });

  /** Column totals over every row (not only the filtered ones). */
  protected readonly columnTotals = computed(() => {
    const sheet = this.sheet();
    const rows = this.rows();
    return Object.fromEntries(
      this.columns().map(column => [
        column.key,
        rows.reduce(
          (sum, row, index) =>
            sum + this.amountOf(row, sheet[index] ?? row.saved, column.key),
          0
        ),
      ])
    ) as Partial<Record<TEditPayslipAmountKey, number>>;
  });

  protected readonly holidayTotal = computed(() =>
    this.rows().reduce((sum, row) => sum + row.holidayBonus, 0)
  );

  protected readonly summary = computed<IBulkEditPayslipSummary>(() =>
    this.views().reduce<IBulkEditPayslipSummary>(
      (acc, view) => ({
        rowsChanged: acc.rowsChanged + (view.changedCount > 0 ? 1 : 0),
        cellsChanged: acc.cellsChanged + view.changedCount,
        netChange: acc.netChange + view.netDelta,
        totalNet: acc.totalNet + view.net,
        totalGross: acc.totalGross + view.gross,
        totalDeductions: acc.totalDeductions + view.deductions,
        totalRulesNet: acc.totalRulesNet + view.rulesNet,
      }),
      {
        rowsChanged: 0,
        cellsChanged: 0,
        netChange: 0,
        totalNet: 0,
        totalGross: 0,
        totalDeductions: 0,
        totalRulesNet: 0,
      }
    )
  );

  protected readonly hasChanges = computed(
    () => this.summary().cellsChanged > 0
  );

  constructor() {
    super();
    // Switching month would drop what is typed: the picker waits until it is saved or discarded.
    effect(() => {
      const control = this.monthForm?.formGroup.get('monthYear');
      if (this.hasChanges()) {
        control?.disable({ emitEvent: false });
      } else {
        control?.enable({ emitEvent: false });
      }
    });

    // Capture phase: the number input would otherwise spin its value on arrow up / down.
    const element = this.host.nativeElement;
    const onKeydown = (event: KeyboardEvent): void =>
      this.onSheetKeydown(event);
    element.addEventListener('keydown', onKeydown, true);
    this.destroyRef.onDestroy(() =>
      element.removeEventListener('keydown', onKeydown, true)
    );
  }

  ngOnInit(): void {
    const initialMonth = this.monthFromQuery() ?? getPayslipCutoffMaxDate();
    this.monthForm = this.formService.createForm<IBulkEditPayslipMonthFormDto>(
      BULK_EDIT_PAYSLIP_MONTH_FORM_CONFIG,
      {
        destroyRef: this.destroyRef,
        defaultValues: { monthYear: initialMonth },
      }
    );
    this.monthForm.formGroup
      .get('monthYear')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: Date | null) => this.loadMonth(value));

    this.loadMonth(initialMonth);
  }

  // ── Toolbar ──

  protected onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  protected setFilter(filter: TBulkEditPayslipFilter): void {
    this.filter.set(filter);
  }

  protected toggleLocked(): void {
    this.lockedOpen.update(open => !open);
  }

  protected initialsOf(name: string): string {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0]?.toUpperCase() ?? '')
      .join('');
  }

  /** Hover text of an amount cell: the saved amount when changed, the rules amount when edited before. */
  protected cellTip(
    view: IBulkEditPayslipRowView,
    key: TEditPayslipAmountKey
  ): string {
    const calculated = view.row.calculated[key];
    return [
      key === 'employeePf' && view.row.pfShare === 0
        ? 'No PF: PF is off in the salary structure of this employee'
        : '',
      this.isManual(view.index, key)
        ? 'Typed by hand: stays as typed when a rate or the split changes'
        : '',
      view.changed[key]
        ? `Saved ${this.money(view.row.saved[key], this.amountFormat)}`
        : '',
      calculated === undefined
        ? ''
        : `Calculated by rules ${this.money(calculated, this.amountFormat)}`,
    ]
      .filter(Boolean)
      .join('  ·  ');
  }

  /** Rupees; limits and reasons drop zero paise, cell amounts pass amountFormat. */
  private money(value: number, format = '1.0-2'): string {
    return formatCurrency(
      value,
      this.locale,
      getCurrencySymbol(this.currencyFormat, 'narrow', this.locale),
      this.currencyFormat,
      format
    );
  }

  /** Sub-heading of the PF / ESIC columns: the rate they are worked out with. */
  protected rateHint(
    key: TEditPayslipAmountKey
  ): { text: string; changed: boolean } | null {
    const rates = this.sheetRates();
    const changed = this.ratesChanged();
    if (!rates) {
      return null;
    }
    if (key === 'employeePf') {
      return {
        text: `${rates.pfRate}% of Basic`,
        changed: !!(changed.pfRate || changed.pfWageCeiling),
      };
    }
    if (key === 'esic') {
      return {
        text: `${rates.esicRate}% of Basic`,
        changed: !!changed.esicRate,
      };
    }
    return null;
  }

  protected isManual(index: number, key: TEditPayslipAmountKey): boolean {
    return this.manualCells().has(this.cellId(index, key));
  }

  protected toggleEditMode(): void {
    this.editMode.update(on => !on);
  }

  /** Cells typed by hand (or edited on an earlier save) that the rules leave alone. */
  protected readonly manualCount = computed(() => this.manualCells().size);

  /**
   * Rules card applied to every row, cells typed by hand included: every amount goes back to
   * what the rules give (with this month's split / rates), then PF / ESIC follow.
   */
  protected applyRulesToAll(): void {
    this.manualCells.set(new Set());
    this.restore(() =>
      this.rows().forEach((row, index) => {
        const group = this.itemGroups()[index];
        for (const field of EDIT_PAYSLIP_FIELDS) {
          if (field.section === 'earnings') {
            group?.get(field.key)?.setValue(this.ruleAmount(row, field.key), {
              emitEvent: false,
            });
          }
        }
        this.resplitRow(index);
        const line = group?.getRawValue() as
          | IBulkEditPayslipSheetRow
          | undefined;
        if (line) {
          this.recalculateRow(index, line);
        }
      })
    );
  }

  /** Rates back to the rules ones; PF / ESIC follow (cells typed by hand stay). */
  protected resetRates(): void {
    const base = this.rulesInfo()?.rates;
    if (base) {
      this.ratesForm.formGroup.patchValue(this.ratesToForm(base));
    }
  }

  /** Form config of one share of one split slab. */
  protected splitField(
    slab: number,
    part: TBulkEditPayslipSplitPart
  ): IInputFieldsConfig {
    return this.ratesForm.fieldConfigs[bulkEditSplitKey(slab, part)];
  }

  // ── Undo ──

  protected revertRow(index: number): void {
    const row = this.rows()[index];
    if (!row) {
      return;
    }
    this.restore(() =>
      this.itemGroups()[index]?.patchValue(this.toSheetRow(row))
    );
    this.setManual(index, this.manualKeys, false);
  }

  private revertCell(index: number, key: TEditPayslipAmountKey): void {
    const row = this.rows()[index];
    const group = this.itemGroups()[index];
    this.restore(() => group?.get(key)?.setValue(row?.saved[key] ?? 0));
    this.setManual(index, [key], false);
  }

  /** Every row back to its saved amounts, the rates back to the rules ones. */
  protected discard(): void {
    this.restore(() => {
      this.rows().forEach((row, index) =>
        this.itemGroups()[index]?.patchValue(this.toSheetRow(row))
      );
      const base = this.rulesInfo()?.rates;
      if (base) {
        this.ratesForm.formGroup.patchValue(this.ratesToForm(base), {
          emitEvent: false,
        });
      }
    });
    this.rates.set(null);
    this.ratesValue.set(this.ratesForm.formGroup.getRawValue());
    this.manualCells.set(this.initialManualCells());
    this.form.formGroup.get('remarks')?.setValue(null);
    this.form.formGroup.markAsPristine();
  }

  /** Runs a put-back without PF / ESIC following it, then refreshes the sheet. */
  private restore(work: () => void): void {
    this.restoring = true;
    try {
      work();
    } finally {
      this.restoring = false;
    }
    this.sheet.set(this.readSheet());
  }

  // ── Save ──

  protected save(): void {
    this.onSubmit();
  }

  protected override handleSubmit(): void {
    const items = this.changedItems();
    if (!items.length) {
      this.notificationService.info(
        PAYROLL_MESSAGES.VALIDATION.BULK_EDIT_NO_CHANGES
      );
      return;
    }
    const remarks =
      // An empty or blank note falls back to the rates reason.
      // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
      this.form.getData().remarks?.trim() || this.ratesReason() || undefined;

    this.saving.set(true);
    this.form.disable();
    this.payrollService
      .bulkEditPayslips({ items, ...(remarks ? { remarks } : {}) })
      .pipe(
        finalize(() => {
          this.saving.set(false);
          this.form.enable();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: response => {
          if (response.failed > 0) {
            this.notificationService.error(
              PAYROLL_MESSAGES.ERROR.PAYSLIPS_BULK_EDIT_PARTIAL.replace(
                '{failed}',
                String(response.failed)
              ).replace('{reason}', response.errors[0]?.error ?? '')
            );
          }
          if (response.success > 0) {
            this.notificationService.success(response.message);
          }
          this.markSaved();
          this.loadMonth(this.month());
        },
        error: error => {
          this.logger.error(
            PAYROLL_MESSAGES.ERROR.PAYSLIPS_BULK_EDIT_FAILED,
            error
          );
        },
      });
  }

  // ── Keyboard: Enter / ↓ next row, Shift+Enter / ↑ previous row, Esc undo cell ──

  private onSheetKeydown(event: KeyboardEvent): void {
    if (!this.editMode()) {
      return;
    }
    const cell = (event.target as HTMLElement | null)?.closest<HTMLElement>(
      '[data-cell]'
    );
    if (!cell?.dataset['cell']) {
      return;
    }
    const [indexText, key] = cell.dataset['cell'].split(':');
    const index = Number(indexText);

    if (event.key === 'Escape') {
      this.stopKey(event);
      this.revertCell(index, key as TEditPayslipAmountKey);
      return;
    }

    const step = this.stepOf(event);
    if (!step) {
      return;
    }
    this.stopKey(event);

    const visible = this.visibleViews();
    const position = visible.findIndex(view => view.index === index);
    const next = visible[position + step];
    const input = next
      ? this.host.nativeElement.querySelector<HTMLInputElement>(
          `[data-cell="${next.index}:${key}"] input`
        )
      : null;
    input?.focus();
    input?.select();
  }

  /** Rows to move: 1 down, -1 up, 0 for any other key. */
  private stepOf(event: KeyboardEvent): number {
    if (event.key === 'ArrowDown') {
      return 1;
    }
    if (event.key === 'ArrowUp') {
      return -1;
    }
    if (event.key === 'Enter') {
      return event.shiftKey ? -1 : 1;
    }
    return 0;
  }

  private stopKey(event: KeyboardEvent): void {
    event.preventDefault();
    event.stopPropagation();
  }

  // ── Loading ──

  private loadMonth(month: Date | null): void {
    this.month.set(month);
    this.syncQuery(month);
    if (!month) {
      this.applyPayslips([]);
      return;
    }

    this.loading.set(true);
    this.payrollService
      .getPayslipList({
        monthYear: month,
        pageSize: BULK_EDIT_PAYSLIP_PAGE_SIZE,
        page: 1,
      })
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: response => this.applyPayslips(response.records),
        error: () => this.applyPayslips([]),
      });
  }

  private applyPayslips(records: IPayslipGetBaseResponseDto[]): void {
    const me = this.authService.getCurrentUser()?.userId;
    const active = records
      .filter(r => r.status !== EPayslipStatus.CANCELLED)
      .sort((a, b) => this.nameOf(a).localeCompare(this.nameOf(b)));

    this.rows.set(
      active.filter(r => !payslipEditBlockReason(r, me)).map(r => this.toRow(r))
    );
    this.locked.set(
      active.flatMap(r => {
        const reason = payslipEditBlockReason(r, me);
        return reason
          ? [
              {
                id: r.id,
                name: this.nameOf(r),
                employeeId: r.user?.employeeId ?? '',
                status: r.status,
                reason,
                net: Number(r.netPayable ?? 0),
              },
            ]
          : [];
      })
    );
    this.buildSheet();
  }

  private buildSheet(): void {
    const rows = this.rows();
    this.columns.set(this.columnsFor(rows));
    this.form = this.formService.createForm<IBulkEditPayslipUIFormDto>(
      buildBulkEditPayslipFormConfig(this.columns()),
      {
        destroyRef: this.destroyRef,
        defaultValues: {
          items: rows.map(row => this.toSheetRow(row)),
          remarks: null,
        },
      }
    );
    const items = this.form.formGroup.get('items') as FormArray<FormGroup>;
    this.itemGroups.set(items.controls);
    this.sheet.set(this.readSheet());
    this.form.formGroup.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.onSheetChange());

    this.rates.set(null);
    this.manualCells.set(this.initialManualCells());
    const base = this.rulesInfo()?.rates;
    this.ratesForm = this.formService.createForm<IBulkEditPayslipRatesFormDto>(
      buildBulkEditPayslipRatesFormConfig(base?.split.length ?? 0),
      {
        destroyRef: this.destroyRef,
        defaultValues: base ? this.ratesToForm(base) : {},
      }
    );
    this.ratesValue.set(this.ratesForm.formGroup.getRawValue());
    this.ratesForm.formGroup.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.onRatesChange());
  }

  // ── PF / ESIC follow the earnings and the rates ──

  /**
   * A typed PF / ESIC cell is kept as typed from then on; a row whose earnings changed has its
   * other PF / ESIC worked out again.
   */
  private onSheetChange(): void {
    const before = this.sheet();
    const after = this.readSheet();
    if (!this.restoring) {
      after.forEach((line, index) => {
        const old = before[index];
        if (!old) {
          return;
        }
        const typed = this.manualKeys.filter(key => line[key] !== old[key]);
        this.setManual(index, typed, true);
        if (this.earningKeys.some(key => line[key] !== old[key])) {
          this.recalculateRow(index, line);
        }
      });
    }
    this.sheet.set(this.readSheet());
  }

  private onRatesChange(): void {
    const value =
      this.ratesForm.formGroup.getRawValue() as IBulkEditPayslipRatesFormDto;
    this.ratesValue.set(value);
    const base = this.rulesInfo()?.rates;
    if (!base || this.restoring) {
      return;
    }
    const previous = this.rates() ?? base;
    const slabs = this.slabViews();
    // An emptied box means the rules rate; a slab not adding up to 100% keeps its last good split.
    this.rates.set({
      pfRate: value.pfRate ?? base.pfRate,
      pfWageCeiling: value.pfWageCeiling ?? base.pfWageCeiling,
      esicRate: value.esicRate ?? base.esicRate,
      split: base.split.map((rule, i) =>
        slabs[i]?.valid
          ? this.splitFromForm(value, i)
          : (previous.split[i] ?? rule)
      ),
    });
    this.rows().forEach((_, index) => {
      this.resplitRow(index);
      const line = this.readSheet()[index];
      if (line) {
        this.recalculateRow(index, line);
      }
    });
    this.sheet.set(this.readSheet());
  }

  /** PF / ESIC of one row from its earnings, as the payroll engine works them out. */
  private recalculateRow(index: number, line: IBulkEditPayslipSheetRow): void {
    const row = this.rows()[index];
    const group = this.itemGroups()[index];
    // No rules to work from (payslips older than the payroll engine): leave PF / ESIC alone.
    if (!row || !group || (!row.rules && !this.sheetRates())) {
      return;
    }
    const expected = this.deductionsOf(row, line);
    for (const key of BULK_EDIT_PAYSLIP_DEDUCTION_KEYS) {
      const control = group.get(key);
      if (
        control &&
        !this.isManual(index, key) &&
        Number(control.value) !== expected[key]
      ) {
        control.setValue(expected[key], { emitEvent: false });
      }
    }
  }

  /**
   * Basic / HRA / Special of one row under the split of its slab: the row's saved total of the
   * three shared out again when that slab's split was changed, the saved amounts when not.
   * A row with one of the three typed by hand is left alone.
   */
  private resplitRow(index: number): void {
    const row = this.rows()[index];
    const group = this.itemGroups()[index];
    const split = this.rates()?.split[this.slabOf(row)];
    if (
      !row ||
      !group ||
      !split ||
      BULK_EDIT_PAYSLIP_SPLIT_KEYS.some(key => this.isManual(index, key))
    ) {
      return;
    }
    const target: Partial<Record<TEditPayslipAmountKey, number>> =
      this.ratesChanged().split[this.slabOf(row)]
        ? this.splitAmounts(row, split)
        : Object.fromEntries(
            BULK_EDIT_PAYSLIP_SPLIT_KEYS.map(key => [
              key,
              this.ruleAmount(row, key),
            ])
          );
    for (const key of BULK_EDIT_PAYSLIP_SPLIT_KEYS) {
      const control = group.get(key);
      if (control && Number(control.value) !== target[key]) {
        control.setValue(target[key], { emitEvent: false });
      }
    }
  }

  /** As the salary form splits a gross: basic and HRA rounded, special takes the rest. */
  private splitAmounts(
    row: IBulkEditPayslipRow,
    split: IBulkEditPayslipSplit
  ): Partial<Record<TEditPayslipAmountKey, number>> {
    const total = BULK_EDIT_PAYSLIP_SPLIT_KEYS.reduce(
      (sum, key) => sum + this.ruleAmount(row, key),
      0
    );
    const basic = Math.round((total * split.basicPercent) / 100);
    const hra = Math.round((total * split.hraPercent) / 100);
    return {
      basicProrated: basic,
      hraProrated: hra,
      specialAllowanceProrated: total - basic - hra,
    };
  }

  /**
   * An amount as the rules gave it: its pre-edit value when it was edited on an earlier save,
   * else the saved one (which is then the rules one).
   */
  private ruleAmount(
    row: IBulkEditPayslipRow,
    key: TEditPayslipAmountKey
  ): number {
    return row.calculated[key] ?? row.saved[key];
  }

  /** Index of the split slab a row falls in, by its structure's monthly gross. */
  private slabOf(row: IBulkEditPayslipRow | undefined): number {
    const limits = this.rulesInfo()?.slabLimits ?? [];
    const index = limits.findIndex(
      upTo => upTo === null || (row?.salaryGross ?? 0) <= upTo
    );
    return index < 0 ? limits.length - 1 : index;
  }

  private slabLabel(upTo: number | null, before: number | null): string {
    if (upTo !== null) {
      return `Up to ${this.money(upTo)}`;
    }
    return before === null ? 'Any gross' : `Above ${this.money(before)}`;
  }

  private sameSplit(
    a: IBulkEditPayslipSplit,
    b: IBulkEditPayslipSplit
  ): boolean {
    return (
      a.basicPercent === b.basicPercent &&
      a.hraPercent === b.hraPercent &&
      a.specialAllowancePercent === b.specialAllowancePercent
    );
  }

  private splitFromForm(
    value: IBulkEditPayslipRatesFormDto,
    slab: number
  ): IBulkEditPayslipSplit {
    const part = (name: TBulkEditPayslipSplitPart): number =>
      Number(value[bulkEditSplitKey(slab, name)] ?? 0);
    return {
      basicPercent: part('basicPercent'),
      hraPercent: part('hraPercent'),
      specialAllowancePercent: part('specialAllowancePercent'),
    };
  }

  private ratesToForm(
    rates: IBulkEditPayslipRates
  ): IBulkEditPayslipRatesFormDto {
    return {
      pfRate: rates.pfRate,
      pfWageCeiling: rates.pfWageCeiling,
      esicRate: rates.esicRate,
      ...Object.fromEntries(
        rates.split.flatMap((split, slab) =>
          BULK_EDIT_PAYSLIP_SPLIT_PARTS.map(({ part }) => [
            bulkEditSplitKey(slab, part),
            split[part],
          ])
        )
      ),
    };
  }

  private deductionsOf(
    row: IBulkEditPayslipRow,
    line: IBulkEditPayslipSheetRow
  ): Partial<Record<TEditPayslipAmountKey, number>> {
    const rates = this.ratesOf(row);
    const pfOn = row.rules?.pf.enabled ?? true;
    const esicOn = row.rules?.esic.enabled ?? true;

    const pfBasic = this.amountOf(row, line, 'basicProrated') * row.pfShare;
    const pfWage = !pfOn
      ? 0
      : Math.round(
          rates.pfWageCeiling > 0
            ? Math.min(pfBasic, rates.pfWageCeiling)
            : pfBasic
        );
    // ESIC is taken on earned Basic, like PF; coverage (esicApplicable) comes from the server.
    const esicWage =
      esicOn && row.esicApplicable
        ? Math.round(this.amountOf(row, line, 'basicProrated'))
        : 0;

    return {
      employeePf: Math.round((pfWage * rates.pfRate) / 100),
      esic: esicWage > 0 ? Math.ceil((esicWage * rates.esicRate) / 100) : 0,
    };
  }

  /** A rate changed on top of the sheet applies to everyone; the rest stay the row's own rules. */
  private ratesOf(row: IBulkEditPayslipRow): IBulkEditPayslipRates {
    const changed = this.ratesChanged();
    const sheet = this.sheetRates();
    const own: IBulkEditPayslipRates = row.rules
      ? {
          pfRate: row.rules.pf.employeeRate,
          pfWageCeiling: row.rules.pf.wageCeiling,
          esicRate: row.rules.esic.employeeRate,
          split: [],
        }
      : (sheet ?? { pfRate: 0, pfWageCeiling: 0, esicRate: 0, split: [] });
    return {
      split: own.split,
      pfRate: changed.pfRate && sheet ? sheet.pfRate : own.pfRate,
      pfWageCeiling:
        changed.pfWageCeiling && sheet
          ? sheet.pfWageCeiling
          : own.pfWageCeiling,
      esicRate: changed.esicRate && sheet ? sheet.esicRate : own.esicRate,
    };
  }

  private cellId(index: number, key: TEditPayslipAmountKey): string {
    return `${index}:${key}`;
  }

  private setManual(
    index: number,
    keys: TEditPayslipAmountKey[],
    manual: boolean
  ): void {
    if (!keys.length) {
      return;
    }
    const next = new Set(this.manualCells());
    keys.forEach(key =>
      manual
        ? next.add(this.cellId(index, key))
        : next.delete(this.cellId(index, key))
    );
    this.manualCells.set(next);
  }

  /** Amounts edited on an earlier save keep that amount until changed here. */
  private initialManualCells(): Set<string> {
    return new Set(
      this.rows().flatMap((row, index) =>
        this.manualKeys
          .filter(key => key in row.calculated)
          .map(key => this.cellId(index, key))
      )
    );
  }

  /** Reason saved when the rates changed and none was typed. */
  private ratesReason(): string {
    const base = this.rulesInfo()?.rates;
    const current = this.rates();
    const changed = this.ratesChanged();
    if (!base || !current || !this.hasRateChanges()) {
      return '';
    }
    const parts = [
      changed.pfRate ? `PF ${current.pfRate}% (rule ${base.pfRate}%)` : '',
      changed.pfWageCeiling
        ? `PF wage ceiling ${this.money(current.pfWageCeiling)} (rule ${this.money(base.pfWageCeiling)})`
        : '',
      changed.esicRate
        ? `ESIC ${current.esicRate}% (rule ${base.esicRate}%)`
        : '',
      ...this.slabViews()
        .filter(slab => slab.changed)
        .map(slab => {
          const now = current.split[slab.index];
          const trio = (x: IBulkEditPayslipSplit): string =>
            `${x.basicPercent}/${x.hraPercent}/${x.specialAllowancePercent}`;
          return now
            ? `Basic/HRA/Special ${trio(now)}% for ${slab.label.toLowerCase()} (rule ${trio(slab.rule)}%)`
            : '';
        }),
    ].filter(Boolean);
    return PAYROLL_MESSAGES.VALIDATION.BULK_EDIT_RATES_REASON.replace(
      '{month}',
      this.monthLabel()
    ).replace('{changes}', parts.join(', '));
  }

  // ── Sheet maths ──

  /** Components with an amount on any payslip (conveyance / medical are often empty). */
  private columnsFor(rows: IBulkEditPayslipRow[]): IEditPayslipField[] {
    return EDIT_PAYSLIP_FIELDS.filter(
      f =>
        !f.hideIfZero ||
        rows.some(r => r.saved[f.key] > 0 || f.key in r.calculated)
    );
  }

  private readSheet(): IBulkEditPayslipSheetRow[] {
    return this.itemGroups().map(
      group => group.getRawValue() as IBulkEditPayslipSheetRow
    );
  }

  private viewOf(
    row: IBulkEditPayslipRow,
    line: IBulkEditPayslipSheetRow,
    index: number
  ): IBulkEditPayslipRowView {
    const changedKeys = this.changedKeys(row, line);
    const { gross, deductions } = this.totalsOf(row, line);
    const net = gross - deductions;
    const rulesNet = this.rulesNetOf(row);
    return {
      index,
      row,
      gross,
      deductions,
      net,
      netDelta: this.paise(net - row.savedNet),
      rulesNet,
      rulesDiff: this.paise(net - rulesNet),
      changed: Object.fromEntries(changedKeys.map(key => [key, true])),
      changedCount: changedKeys.length,
      editedBefore: Object.keys(row.calculated).length > 0,
    };
  }

  /**
   * Net the payroll rules gave for the month: each amount as calculated (its pre-edit value when
   * it was edited), so attendance / LOP is in it but no manual change.
   */
  private rulesNetOf(row: IBulkEditPayslipRow): number {
    const net = EDIT_PAYSLIP_FIELDS.reduce((sum, field) => {
      const amount = row.calculated[field.key] ?? row.saved[field.key];
      return field.section === 'earnings' ? sum + amount : sum - amount;
    }, row.holidayBonus);
    return this.paise(net);
  }

  /** Rounded to the paisa (no floating-point leftovers in differences). */
  private paise(value: number): number {
    return Math.round(value * 100) / 100;
  }

  /** Hover text of the "as per rules" cell: how the rules net comes about. */
  protected rulesTip(view: IBulkEditPayslipRowView): string {
    const { row } = view;
    const days = `${row.payDays}/${row.totalDays} days paid`;
    const structure = row.salaryGross
      ? `Structure ${this.money(row.salaryGross, this.amountFormat)}/month · `
      : '';
    const diff = view.rulesDiff
      ? ` · paying ${this.money(Math.abs(view.rulesDiff), this.amountFormat)} ${view.rulesDiff > 0 ? 'more' : 'less'}`
      : '';
    return `${structure}${days} → as per rules ${this.money(view.rulesNet, this.amountFormat)}${diff}`;
  }

  private toRow(record: IPayslipGetBaseResponseDto): IBulkEditPayslipRow {
    const calculation = record.calculation ?? null;
    return {
      id: record.id,
      name: this.nameOf(record),
      employeeId: record.user?.employeeId ?? '',
      payDays: Number(record.payDays ?? 0),
      totalDays: Number(record.totalDays ?? 0),
      holidayBonus: Number(record.holidayBonus ?? 0),
      savedNet: Number(record.netPayable ?? 0),
      saved: Object.fromEntries(
        EDIT_PAYSLIP_FIELDS.map(f => [f.key, Number(record[f.key] ?? 0)])
      ) as Record<TEditPayslipAmountKey, number>,
      calculated: Object.fromEntries(
        Object.entries(record.manualOverrides ?? {}).map(([key, o]) => [
          key,
          o.original,
        ])
      ),
      rules: calculation?.rules ?? null,
      rulesVersionId: calculation?.rulesVersion.id ?? null,
      rulesFrom: calculation?.rulesVersion.effectiveFrom ?? null,
      pfShare: this.pfShareOf(record),
      esicApplicable:
        calculation?.esicApplicable ?? Number(record.esicWage ?? 0) > 0,
      salaryGross: Number(record.salaryStructure?.grossSalary ?? 0),
    };
  }

  /** PF on all earned basic, none, or (PF started / stopped mid-month) the part it was due on. */
  private pfShareOf(record: IPayslipGetBaseResponseDto): number {
    const segments = record.calculation?.segments ?? [];
    const withPf = segments.filter(segment => segment.pfApplicable).length;
    if (!segments.length) {
      return Number(record.pfWage ?? 0) > 0 ? 1 : 0;
    }
    if (withPf === segments.length) {
      return 1;
    }
    if (!withPf) {
      return 0;
    }
    const basic = Number(record.basicProrated ?? 0);
    return basic > 0 ? Math.min(1, Number(record.pfWage ?? 0) / basic) : 0;
  }

  private toSheetRow(row: IBulkEditPayslipRow): IBulkEditPayslipSheetRow {
    return { ...row.saved };
  }

  private nameOf(record: IPayslipGetBaseResponseDto): string {
    return `${record.user?.firstName ?? ''} ${record.user?.lastName ?? ''}`.trim();
  }

  /** An emptied cell counts as unchanged (its saved amount). */
  private amountOf(
    row: IBulkEditPayslipRow,
    line: IBulkEditPayslipSheetRow,
    key: TEditPayslipAmountKey
  ): number {
    const value = line[key];
    return value === null || value === undefined
      ? row.saved[key]
      : Number(value);
  }

  private totalsOf(
    row: IBulkEditPayslipRow,
    line: IBulkEditPayslipSheetRow
  ): { gross: number; deductions: number } {
    return EDIT_PAYSLIP_FIELDS.reduce(
      (acc, f) =>
        f.section === 'earnings'
          ? { ...acc, gross: acc.gross + this.amountOf(row, line, f.key) }
          : {
              ...acc,
              deductions: acc.deductions + this.amountOf(row, line, f.key),
            },
      { gross: row.holidayBonus, deductions: 0 }
    );
  }

  private changedKeys(
    row: IBulkEditPayslipRow,
    line: IBulkEditPayslipSheetRow
  ): TEditPayslipAmountKey[] {
    return EDIT_PAYSLIP_FIELDS.map(f => f.key).filter(
      key => this.amountOf(row, line, key) !== row.saved[key]
    );
  }

  /** Per payslip, only the amounts that differ from the saved ones. */
  private changedItems(): IPayslipBulkEditItemDto[] {
    return this.views().flatMap(view => {
      if (!view.changedCount) {
        return [];
      }
      const line = this.sheet()[view.index] ?? view.row.saved;
      const item: IPayslipBulkEditItemDto = { id: view.row.id };
      for (const key of Object.keys(view.changed) as TEditPayslipAmountKey[]) {
        item[key] = this.amountOf(view.row, line, key);
      }
      return [item];
    });
  }

  // ── Month in the URL (so a refresh or a shared link opens the same month) ──

  private monthFromQuery(): Date | null {
    const value = this.route.snapshot.queryParamMap.get('month');
    const match = value?.match(/^(\d{4})-(\d{2})$/);
    return match ? new Date(Number(match[1]), Number(match[2]) - 1, 1) : null;
  }

  private syncQuery(month: Date | null): void {
    const value = month
      ? `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`
      : null;
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { month: value },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
