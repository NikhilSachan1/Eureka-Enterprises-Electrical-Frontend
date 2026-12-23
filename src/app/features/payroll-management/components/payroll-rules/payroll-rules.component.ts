import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
} from '@angular/core';
import { DatePipe, formatDate } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { TableLazyLoadEvent } from 'primeng/table';
import { APP_CONFIG } from '@core/config';
import { APP_PERMISSION } from '@core/constants';
import { LoggerService } from '@core/services';
import { FinancialYearService } from '@core/services/financial-year.service';
import { transformDateFormat } from '@shared/utility';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { StatusTagComponent } from '@shared/components/status-tag/status-tag.component';
import { COMMON_PAGE_HEADER_ACTIONS } from '@shared/config/common-page-header-actions.config';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import {
  ConfirmationDialogService,
  DrawerService,
  NotificationService,
  TableServerSideParamsBuilderService,
  TableService,
} from '@shared/services';
import {
  EButtonActionType,
  EDrawerSize,
  IEnhancedTable,
  IPageHeaderConfig,
  ITableActionClickEvent,
} from '@shared/types';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import {
  IPayrollRulesVersionDrawerData,
  IPayrollRulesVersionRow,
} from '@features/payroll-management/types/payroll.interface';
import { IPayrollRulesVersionsGetRequestDto } from '@features/payroll-management/types/payroll.dto';
import { PAYROLL_RULES_STATUS_TAG } from '@features/payroll-management/config/payroll-rules-view.config';
import { PAYROLL_RULES_VERSIONS_TABLE_ENHANCED_CONFIG } from '@features/payroll-management/config/table/payroll-rules-versions.config';
import {
  APPLY_PAYROLL_RULES_DIALOG_CONFIG,
  DELETE_PAYROLL_RULES_VERSION_DIALOG_CONFIG,
} from '@features/payroll-management/config/dialog/payroll-rules.dialog.config';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import {
  applyRulesDateRange,
  toPayrollRulesVersionRow,
} from '@features/payroll-management/shared/utils/payroll-rules.util';
import { PayrollRulesVersionDrawerComponent } from './payroll-rules-version-drawer/payroll-rules-version-drawer.component';

/** Payroll rules versions as a table, newest first; a version's rules open in a drawer. */
@Component({
  selector: 'app-payroll-rules',
  imports: [
    PageHeaderComponent,
    DataTableComponent,
    StatusTagComponent,
    DatePipe,
  ],
  templateUrl: './payroll-rules.component.html',
  styleUrl: './payroll-rules.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PayrollRulesComponent implements OnInit {
  private readonly payrollService = inject(PayrollService);
  private readonly tableService = inject(TableService);
  private readonly paramsBuilder = inject(TableServerSideParamsBuilderService);
  private readonly drawerService = inject(DrawerService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly logger = inject(LoggerService);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly financialYearService = inject(FinancialYearService);

  protected readonly dateFormat = APP_CONFIG.DATE_FORMATS.DEFAULT;
  protected table!: IEnhancedTable;
  private lastTableEvent: TableLazyLoadEvent | null = null;

  protected readonly pageHeaderConfig: IPageHeaderConfig = {
    title: PAYROLL_MESSAGES.PAGE_HEADER.PAYROLL_RULES_TITLE,
    subtitle: PAYROLL_MESSAGES.PAGE_HEADER.PAYROLL_RULES_SUBTITLE,
    showFinancialYear: true,
    showHeaderButton: true,
    headerButtonConfig: [
      {
        ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_1,
        label: 'New Rules Version',
        actionName: 'newVersion',
        permission: [APP_PERMISSION.PAYROLL_RULES.MANAGE],
      },
    ],
  };

  ngOnInit(): void {
    this.table = this.tableService.createTable(
      PAYROLL_RULES_VERSIONS_TABLE_ENHANCED_CONFIG
    );
  }

  protected onTableStateChange(event: TableLazyLoadEvent): void {
    this.lastTableEvent = event;
    this.loadVersions();
  }

  private loadVersions(): void {
    const { page, pageSize } = this.paramsBuilder.resolvePagination(
      this.lastTableEvent ?? {}
    );
    this.table.setLoading(true);
    this.payrollService
      .getPayrollRulesVersions({
        page,
        limit: Math.min(pageSize, 100),
        ...this.financialYearPeriod(),
      })
      .pipe(
        finalize(() => this.table.setLoading(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ({ records, total }) => {
          this.table.setData(records.map(toPayrollRulesVersionRow));
          this.table.updateTableConfig({ totalRecords: total });
        },
        error: error => {
          this.table.setLoadError();
          this.logger.error(
            PAYROLL_MESSAGES.ERROR.PAYROLL_RULES_LOAD_FAILED,
            error
          );
        },
      });
  }

  protected onHeaderButtonClick(actionName: string): void {
    if (actionName === 'newVersion') {
      this.openForm(null, this.currentVersionId());
    }
  }

  protected onRowAction(
    event: ITableActionClickEvent<IPayrollRulesVersionRow>
  ): void {
    const [row] = event.selectedRows;
    if (!row) {
      return;
    }
    switch (event.actionType) {
      case EButtonActionType.VIEW:
        this.openVersionDrawer(row);
        break;
      case EButtonActionType.APPLY_PAYROLL_RULES:
        this.openApplyRulesDialog(row);
        break;
      case EButtonActionType.ADD:
        this.openForm(null, row.id);
        break;
      case EButtonActionType.EDIT:
        this.openForm(row.id, null);
        break;
      case EButtonActionType.DELETE:
        this.confirmDelete(row.id);
        break;
      default:
        break;
    }
  }

  private openVersionDrawer(row: IPayrollRulesVersionRow): void {
    const from = this.formatVersionStart(row);
    const componentData: IPayrollRulesVersionDrawerData = {
      versionId: row.id,
    };
    this.drawerService.showDrawer(PayrollRulesVersionDrawerComponent, {
      header: `Payroll Rules from ${from}`,
      subtitle: PAYROLL_RULES_STATUS_TAG[row.status].label,
      size: EDrawerSize.LARGE,
      componentData,
    });
  }

  private confirmDelete(id: string): void {
    this.confirmationDialogService.showConfirmationDialog(
      EButtonActionType.DELETE,
      {
        ...DELETE_PAYROLL_RULES_VERSION_DIALOG_CONFIG,
        onAccept: () => this.deleteVersion(id),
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
        this.loadVersions();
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

  protected statusTagOf(
    row: IPayrollRulesVersionRow
  ): (typeof PAYROLL_RULES_STATUS_TAG)[IPayrollRulesVersionRow['status']] {
    return PAYROLL_RULES_STATUS_TAG[row.status];
  }

  private rows(): IPayrollRulesVersionRow[] {
    return this.table.data() as unknown as IPayrollRulesVersionRow[];
  }

  private currentVersionId(): string | null {
    return this.rows().find(row => row.status === 'CURRENT')?.id ?? null;
  }

  /** Applies one version: the date is limited to the days it is in force, from today on. */
  private openApplyRulesDialog(row: IPayrollRulesVersionRow): void {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const range = applyRulesDateRange(row, today);
    if (!range) {
      return;
    }
    this.confirmationDialogService.showConfirmationDialog(
      EButtonActionType.APPLY_PAYROLL_RULES,
      APPLY_PAYROLL_RULES_DIALOG_CONFIG,
      null,
      false,
      false,
      {
        defaultEffectiveFrom: range.min,
        maxEffectiveFrom: range.max,
        rulesLabel: `Using payroll rules from ${this.formatVersionStart(row)}`,
      }
    );
  }

  /**
   * Versions in force during the selected FY. For the current FY there is no end, so versions
   * already set up for a later date (e.g. next April) still show. "All" picked: every version.
   */
  private financialYearPeriod(): Pick<
    IPayrollRulesVersionsGetRequestDto,
    'fromDate' | 'toDate'
  > {
    const range = this.financialYearService.selectedFinancialYearRange();
    if (!range) {
      return {};
    }
    const { startDate, endDate } = range;
    return {
      fromDate: transformDateFormat(startDate),
      ...(this.financialYearService.isCurrentFinancialYearSelected()
        ? {}
        : { toDate: transformDateFormat(endDate) }),
    };
  }

  private formatVersionStart(row: IPayrollRulesVersionRow): string {
    return row.effectiveFrom
      ? formatDate(
          row.effectiveFrom,
          APP_CONFIG.DATE_FORMATS.DEFAULT,
          APP_CONFIG.DATE_FORMATS.DISPLAY_LOCALE
        )
      : 'the start';
  }
}
