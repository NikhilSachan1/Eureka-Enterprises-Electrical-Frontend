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
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import { IPayrollRulesVersion } from '@features/payroll-management/types/payroll.dto';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import { APP_CONFIG } from '@core/config';
import { EButtonActionType, IPageHeaderConfig } from '@shared/types';
import { COMMON_PAGE_HEADER_ACTIONS } from '@shared/config/common-page-header-actions.config';
import { ICONS, ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { APP_PERMISSION } from '@core/constants';
import {
  ConfirmationDialogService,
  NotificationService,
} from '@shared/services';
import {
  APPLY_PAYROLL_RULES_DIALOG_CONFIG,
  DELETE_PAYROLL_RULES_VERSION_DIALOG_CONFIG,
} from '@features/payroll-management/config/dialog/payroll-rules.dialog.config';
import { AppPermissionService, LoggerService } from '@core/services';
import {
  buildSplitSlabRows,
  describeRuleChanges,
} from '@features/payroll-management/shared/utils/payroll-rules.util';

@Component({
  selector: 'app-payroll-rules',
  imports: [PageHeaderComponent, CurrencyPipe, DatePipe, NgTemplateOutlet],
  templateUrl: './payroll-rules.component.html',
  styleUrl: './payroll-rules.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PayrollRulesComponent implements OnInit {
  private readonly payrollService = inject(PayrollService);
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
  protected readonly canManage = this.appPermissionService.hasPermission(
    APP_PERMISSION.PAYROLL_RULES.MANAGE
  );

  protected readonly versions = signal<IPayrollRulesVersion[]>([]);
  private readonly selectedId = signal<string | null>(null);
  protected readonly loading = signal(true);
  protected readonly loadError = signal(false);

  protected readonly selected = computed<IPayrollRulesVersion | null>(() => {
    const list = this.versions();
    return (
      list.find(v => v.id === this.selectedId()) ??
      list.find(v => v.status === 'CURRENT') ??
      list[0] ??
      null
    );
  });

  /** The version that ran before the selected one (the list is newest first). */
  protected readonly previous = computed<IPayrollRulesVersion | null>(() => {
    const list = this.versions();
    const index = list.findIndex(v => v.id === this.selected()?.id);
    return index >= 0 ? (list[index + 1] ?? null) : null;
  });

  protected readonly changes = computed<Record<string, string>>(() => {
    const selected = this.selected();
    return selected
      ? describeRuleChanges(this.previous()?.rules ?? null, selected.rules)
      : {};
  });

  protected readonly hasChanges = computed(
    () => Object.keys(this.changes()).length > 0
  );

  protected readonly splitSlabs = computed(() =>
    buildSplitSlabRows(this.selected()?.rules.salarySplit.slabs ?? [])
  );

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
    this.loadVersions();
  }

  protected onHeaderButtonClick(actionName: string): void {
    if (actionName === 'newVersion') {
      this.openForm(null, this.selected()?.id ?? null);
    } else if (actionName === 'applyPayrollRules') {
      this.openApplyRulesDialog();
    }
  }

  protected selectVersion(version: IPayrollRulesVersion): void {
    this.selectedId.set(version.id);
  }

  protected copyAsNew(version: IPayrollRulesVersion): void {
    this.openForm(null, version.id);
  }

  protected editVersion(version: IPayrollRulesVersion): void {
    this.openForm(version.id, null);
  }

  protected confirmDelete(version: IPayrollRulesVersion): void {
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
        this.selectedId.set(null);
        this.loadVersions();
      });
  }

  private loadVersions(): void {
    this.loading.set(true);
    this.payrollService
      .getPayrollRulesVersions()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: versions => {
          this.versions.set(versions);
          this.loading.set(false);
        },
        error: err => {
          this.loading.set(false);
          this.loadError.set(true);
          this.logger.error(
            PAYROLL_MESSAGES.ERROR.PAYROLL_RULES_LOAD_FAILED,
            err
          );
        },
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

  /** Effective date defaults to the newest version's date, or today when that has passed. */
  private openApplyRulesDialog(): void {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const newest = this.versions()[0]?.effectiveFrom;
    const newestDate = newest ? new Date(newest) : null;
    this.confirmationDialogService.showConfirmationDialog(
      EButtonActionType.PAGE_HEADER_BUTTON_1,
      APPLY_PAYROLL_RULES_DIALOG_CONFIG,
      null,
      false,
      false,
      {
        defaultEffectiveFrom:
          newestDate && newestDate > today ? newestDate : today,
      }
    );
  }
}
