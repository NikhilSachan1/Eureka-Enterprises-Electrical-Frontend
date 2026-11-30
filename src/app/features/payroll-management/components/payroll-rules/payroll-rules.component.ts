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
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { Select } from 'primeng/select';
import { InputNumber } from 'primeng/inputnumber';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { StatusTagComponent } from '@shared/components/status-tag/status-tag.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import {
  PAYROLL_RULES_ENABLED_TAG,
  PAYROLL_RULES_PREVIEW_GROSS_PRESETS,
  PAYROLL_RULES_STATUS_TAG,
  PAYROLL_RULES_VERSION_BUTTONS,
  PAYROLL_RULES_VERSIONS_PAGE_SIZE,
} from '@features/payroll-management/config/payroll-rules-view.config';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import {
  IPayrollRulesVersion,
  IPayrollRulesVersionDetail,
} from '@features/payroll-management/types/payroll.dto';
import { IPayrollRulesPreview } from '@features/payroll-management/types/payroll.interface';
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
  buildRulesPreview,
  buildSplitSlabRows,
  describeRuleChanges,
} from '@features/payroll-management/shared/utils/payroll-rules.util';

/**
 * Payroll rules versions. The picker loads the versions a page at a time (dates, status, usage
 * only); a version's rules are fetched when it is opened.
 */
@Component({
  selector: 'app-payroll-rules',
  imports: [
    PageHeaderComponent,
    StatusTagComponent,
    ButtonComponent,
    CurrencyPipe,
    DatePipe,
    NgTemplateOutlet,
    FormsModule,
    Select,
    InputNumber,
  ],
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
  protected readonly statusTag = PAYROLL_RULES_STATUS_TAG;
  protected readonly enabledTag = PAYROLL_RULES_ENABLED_TAG;
  protected readonly versionButtons = PAYROLL_RULES_VERSION_BUTTONS;
  protected readonly grossPresets = PAYROLL_RULES_PREVIEW_GROSS_PRESETS;
  protected readonly canManage = this.appPermissionService.hasPermission(
    APP_PERMISSION.PAYROLL_RULES.MANAGE
  );

  // Version picker (paged summaries)
  protected readonly versions = signal<IPayrollRulesVersion[]>([]);
  protected readonly totalVersions = signal(0);
  private readonly loadedPage = signal(0);
  protected readonly loadingMore = signal(false);
  protected readonly hasMoreVersions = computed(
    () => this.versions().length < this.totalVersions()
  );

  // Selected version (fetched on open)
  protected readonly selectedId = signal<string | null>(null);
  protected readonly detail = signal<IPayrollRulesVersionDetail | null>(null);
  protected readonly detailLoading = signal(false);

  protected readonly loading = signal(true);
  protected readonly loadError = signal(false);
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
    this.reloadVersions();
  }

  protected onHeaderButtonClick(actionName: string): void {
    if (actionName === 'newVersion') {
      this.openForm(null, this.selectedId());
    } else if (actionName === 'applyPayrollRules') {
      this.openApplyRulesDialog();
    }
  }

  protected selectVersion(id: string): void {
    if (id && id !== this.selectedId()) {
      this.openVersion(id);
    }
  }

  /** Status tag of a version row in the picker (its templates are untyped). */
  protected statusOf(version: {
    status: IPayrollRulesVersion['status'];
  }): (typeof PAYROLL_RULES_STATUS_TAG)[IPayrollRulesVersion['status']] {
    return this.statusTag[version.status];
  }

  protected loadMoreVersions(): void {
    this.fetchVersionsPage(this.loadedPage() + 1);
  }

  protected setPreviewGross(gross: number | null): void {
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
        this.reloadVersions();
      });
  }

  /** First page of the picker, then opens the current version (or the newest). */
  private reloadVersions(): void {
    this.loading.set(true);
    this.versions.set([]);
    this.loadedPage.set(0);
    this.selectedId.set(null);
    this.detail.set(null);
    this.fetchVersionsPage(1, () => {
      const list = this.versions();
      const initial = list.find(v => v.status === 'CURRENT') ?? list[0];
      if (initial) {
        this.openVersion(initial.id);
      }
    });
  }

  private fetchVersionsPage(page: number, then?: () => void): void {
    this.loadingMore.set(page > 1);
    this.payrollService
      .getPayrollRulesVersions({
        page,
        limit: PAYROLL_RULES_VERSIONS_PAGE_SIZE,
      })
      .pipe(
        finalize(() => {
          this.loading.set(false);
          this.loadingMore.set(false);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: response => {
          this.versions.update(list => [...list, ...response.records]);
          this.totalVersions.set(response.total);
          this.loadedPage.set(page);
          then?.();
        },
        error: err => {
          this.loadError.set(true);
          this.logger.error(
            PAYROLL_MESSAGES.ERROR.PAYROLL_RULES_LOAD_FAILED,
            err
          );
        },
      });
  }

  private openVersion(id: string): void {
    this.selectedId.set(id);
    this.detailLoading.set(true);
    this.payrollService
      .getPayrollRulesVersion(id)
      .pipe(
        finalize(() => this.detailLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(detail => {
        if (this.selectedId() === id) {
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
