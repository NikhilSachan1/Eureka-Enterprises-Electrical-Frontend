import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { CurrencyPipe, DatePipe, NgTemplateOutlet } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { distinctUntilChanged, finalize } from 'rxjs';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { StatusTagComponent } from '@shared/components/status-tag/status-tag.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import {
  PAYROLL_RULES_ENABLED_TAG,
  PAYROLL_RULES_PREVIEW_GROSS_FIELD,
  PAYROLL_RULES_PREVIEW_GROSS_PRESETS,
  PAYROLL_RULES_STATUS_TAG,
  PAYROLL_RULES_VERSION_BUTTONS,
  PAYROLL_RULES_VERSION_PICKER_FORM_CONFIG,
} from '@features/payroll-management/config/payroll-rules-view.config';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import { IPayrollRulesVersionDetail } from '@features/payroll-management/types/payroll.dto';
import {
  IPayrollRulesPreview,
  IPayrollRulesVersionPickerFormDto,
} from '@features/payroll-management/types/payroll.interface';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import { APP_CONFIG } from '@core/config';
import {
  EButtonActionType,
  IEnhancedForm,
  IPageHeaderConfig,
} from '@shared/types';
import { COMMON_PAGE_HEADER_ACTIONS } from '@shared/config/common-page-header-actions.config';
import { ICONS, ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { APP_PERMISSION } from '@core/constants';
import {
  ConfirmationDialogService,
  FormService,
  NotificationService,
} from '@shared/services';
import {
  APPLY_PAYROLL_RULES_DIALOG_CONFIG,
  DELETE_PAYROLL_RULES_VERSION_DIALOG_CONFIG,
} from '@features/payroll-management/config/dialog/payroll-rules.dialog.config';
import { AppPermissionService, LoggerService } from '@core/services';
import {
  buildRulesPreview,
  buildSplitSlabRows,
  describeRuleChanges,
} from '@features/payroll-management/shared/utils/payroll-rules.util';

/**
 * Payroll rules versions. The shared paginated select lists the versions (dates, status, usage);
 * a version's rules are fetched when it is picked. Opens on the rules in force today.
 */
@Component({
  selector: 'app-payroll-rules',
  imports: [
    PageHeaderComponent,
    StatusTagComponent,
    ButtonComponent,
    InputFieldComponent,
    CurrencyPipe,
    DatePipe,
    NgTemplateOutlet,
    ReactiveFormsModule,
  ],
  templateUrl: './payroll-rules.component.html',
  styleUrl: './payroll-rules.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PayrollRulesComponent implements OnInit {
  private readonly payrollService = inject(PayrollService);
  private readonly formService = inject(FormService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly logger = inject(LoggerService);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly appPermissionService = inject(AppPermissionService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly currencyFormat = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected readonly dateFormat = APP_CONFIG.DATE_FORMATS.DEFAULT;
  protected readonly statusTag = PAYROLL_RULES_STATUS_TAG;
  protected readonly enabledTag = PAYROLL_RULES_ENABLED_TAG;
  protected readonly versionButtons = PAYROLL_RULES_VERSION_BUTTONS;
  protected readonly grossPresets = PAYROLL_RULES_PREVIEW_GROSS_PRESETS;
  protected readonly previewGrossField = PAYROLL_RULES_PREVIEW_GROSS_FIELD;
  protected readonly canManage = this.appPermissionService.hasPermission(
    APP_PERMISSION.PAYROLL_RULES.MANAGE
  );

  protected picker!: IEnhancedForm<IPayrollRulesVersionPickerFormDto>;
  protected readonly detail = signal<IPayrollRulesVersionDetail | null>(null);
  protected readonly detailLoading = signal(false);
  protected readonly loading = signal(true);
  protected readonly noRules = signal(false);
  protected readonly previewGross = signal<number>(
    PAYROLL_RULES_PREVIEW_GROSS_PRESETS[1]
  );

  protected readonly changes = computed<Record<string, string>>(() => {
    const detail = this.detail();
    return detail
      ? describeRuleChanges(detail.previousRules, detail.rules)
      : {};
  });

  protected readonly hasChanges = computed(
    () => Object.keys(this.changes()).length > 0
  );

  protected readonly splitSlabs = computed(() =>
    buildSplitSlabRows(this.detail()?.rules.salarySplit.slabs ?? [])
  );

  protected readonly preview = computed<IPayrollRulesPreview | null>(() => {
    const detail = this.detail();
    const gross = Number(this.previewGross() ?? 0);
    return detail && gross > 0 ? buildRulesPreview(gross, detail.rules) : null;
  });

  protected readonly pageHeaderConfig = computed<IPageHeaderConfig>(() => ({
    title: PAYROLL_MESSAGES.PAGE_HEADER.PAYROLL_RULES_TITLE,
    subtitle: PAYROLL_MESSAGES.PAGE_HEADER.PAYROLL_RULES_SUBTITLE,
    showHeaderButton: true,
    headerButtonConfig: [
      {
        ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_2,
        label: 'Apply to All Salary Structures',
        icon: ICONS.COMMON.SYNC,
        actionName: 'applyPayrollRules',
        permission: [APP_PERMISSION.PAYROLL_RULES.APPLY],
      },
      {
        ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_1,
        label: 'New Rules Version',
        actionName: 'newVersion',
        permission: [APP_PERMISSION.PAYROLL_RULES.MANAGE],
      },
    ],
  }));

  ngOnInit(): void {
    this.picker =
      this.formService.createForm<IPayrollRulesVersionPickerFormDto>(
        PAYROLL_RULES_VERSION_PICKER_FORM_CONFIG,
        { destroyRef: this.destroyRef }
      );
    this.picker.formGroup.controls['version'].valueChanges
      .pipe(distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe(id => {
        if (id) {
          this.openVersion(id as string);
        }
      });
    this.openCurrentVersion();
  }

  protected onHeaderButtonClick(actionName: string): void {
    if (actionName === 'newVersion') {
      this.openForm(null, this.detail()?.id ?? null);
    } else if (actionName === 'applyPayrollRules') {
      this.openApplyRulesDialog();
    }
  }

  protected setPreviewGross(gross: number | null | undefined): void {
    this.previewGross.set(Number(gross ?? 0));
  }

  protected copyAsNew(version: IPayrollRulesVersionDetail): void {
    this.openForm(null, version.id);
  }

  protected editVersion(version: IPayrollRulesVersionDetail): void {
    this.openForm(version.id, null);
  }

  protected confirmDelete(version: IPayrollRulesVersionDetail): void {
    this.confirmationDialogService.showConfirmationDialog(
      EButtonActionType.DELETE,
      {
        ...DELETE_PAYROLL_RULES_VERSION_DIALOG_CONFIG,
        onAccept: () => this.deleteVersion(version.id),
      },
      null,
      false,
      false
    );
  }

  private deleteVersion(id: string): void {
    this.payrollService
      .deletePayrollRulesVersion(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.notificationService.success(
          PAYROLL_MESSAGES.SUCCESS.RULES_VERSION_DELETED
        );
        this.openCurrentVersion();
      });
  }

  /** Picks the rules version in force today. */
  private openCurrentVersion(): void {
    this.loading.set(true);
    this.payrollService
      .getPayrollRules()
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: current => {
          this.noRules.set(false);
          this.picker.formGroup.controls['version'].setValue(current.id);
        },
        error: err => {
          this.noRules.set(true);
          this.logger.error(
            PAYROLL_MESSAGES.ERROR.PAYROLL_RULES_LOAD_FAILED,
            err
          );
        },
      });
  }

  private openVersion(id: string): void {
    this.detailLoading.set(true);
    this.payrollService
      .getPayrollRulesVersion(id)
      .pipe(
        finalize(() => this.detailLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(detail => {
        if (this.picker.formGroup.controls['version'].value === id) {
          this.detail.set(detail);
        }
      });
  }

  /** Edit `editId`, or add a new version prefilled from `fromId`. */
  private openForm(editId: string | null, fromId: string | null): void {
    const segments = editId
      ? [
          ROUTE_BASE_PATHS.PAYROLL,
          ROUTES.PAYROLL.RULES,
          editId,
          ROUTES.PAYROLL.RULES_EDIT,
        ]
      : [
          ROUTE_BASE_PATHS.PAYROLL,
          ROUTES.PAYROLL.RULES,
          ROUTES.PAYROLL.RULES_NEW,
        ];
    void this.router.navigate(segments, {
      queryParams: fromId ? { from: fromId } : undefined,
    });
  }

  /** Effective date defaults to the open version's date when it is still ahead, else today. */
  private openApplyRulesDialog(): void {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const from = this.detail()?.effectiveFrom;
    const fromDate = from ? new Date(from) : null;
    this.confirmationDialogService.showConfirmationDialog(
      EButtonActionType.PAGE_HEADER_BUTTON_1,
      APPLY_PAYROLL_RULES_DIALOG_CONFIG,
      null,
      false,
      false,
      {
        defaultEffectiveFrom: fromDate && fromDate > today ? fromDate : today,
      }
    );
  }
}
