import { FinancialYearService } from '@core/services/financial-year.service';
import { IFinancialYearRange } from '@core/types/financial-year.interface';
import { isDateInFinancialYear } from '@shared/utility/financial-year.util';
import {
  CurrencyPipe,
  DatePipe,
  DecimalPipe,
  formatCurrency,
  formatDate,
} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  OnInit,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AppPermissionService, LoggerService } from '@core/services';
import {
  PAYROLL_ACTION_CONFIG_MAP,
  createPayslipTableEnhancedConfig,
  SEARCH_FILTER_PAYSLIP_FORM_CONFIG,
} from '@features/payroll-management/config';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import {
  IPayslipGetBaseResponseDto,
  IPayslipGetFormDto,
  IPayslipGetResponseDto,
  IPayrollMonthSummaryResponseDto,
} from '@features/payroll-management/types/payroll.dto';
import {
  IPayslip,
  TPayrollFlowActionKey,
} from '@features/payroll-management/types/payroll.interface';
import { EPayslipStatus } from '@features/payroll-management/types/payroll.enum';
import {
  PAYROLL_FLOW_PAGE_SIZE,
  PAYROLL_FLOW_PERMISSIONS,
} from '@features/payroll-management/config/payroll-month-flow.config';
import {
  payslipApproveBlockReason,
  payslipPaidBlockReason,
} from '@features/payroll-management/shared/utils/payslip-action.util';
import { buildPayrollMonthMetricGroups } from '@features/payroll-management/shared/utils/payroll-month-flow.util';
import { MetricsCardComponent } from '@shared/components/metrics-card/metrics-card.component';
import { PayslipTimelineDrawerComponent } from '@features/payroll-management/components/payslip-timeline-drawer/payslip-timeline-drawer.component';
import { GetMyPayslipComponent } from '@features/payroll-management/components/get-my-payslip/get-my-payslip.component';
import { PayrollMonthFlowComponent } from '@features/payroll-management/components/payroll-month-flow/payroll-month-flow.component';
import {
  AppConfigurationService,
  ConfirmationDialogService,
  DrawerService,
  GalleryService,
  LoadingService,
  NotificationService,
  TableServerSideParamsBuilderService,
  TableService,
} from '@shared/services';
import {
  EButtonActionType,
  EDataType,
  EDrawerSize,
  IDataViewDetails,
  IDataViewDetailsWithEntity,
  IEnhancedTable,
  IGalleryInputData,
  IMetricFilterTarget,
  IMetricGroup,
  TMetricFilter,
  IPageHeaderConfig,
  ITableActionClickEvent,
  ITableSearchFilterFormConfig,
} from '@shared/types';
import { TableLazyLoadEvent } from 'primeng/table';
import { finalize, Subscription } from 'rxjs';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import {
  getMappedValueFromArrayOfObjects,
  formatMonthYear,
  getPayslipCutoffMaxDate,
} from '@shared/utility';
import { SearchFilterComponent } from '@shared/components/search-filter/search-filter.component';
import { COMMON_PAGE_HEADER_ACTIONS } from '@shared/config/common-page-header-actions.config';
import { APP_CONFIG } from '@core/config';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import { ICONS, ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { Router } from '@angular/router';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { AuthService } from '@features/auth-management/services/auth.service';
import {
  buildPayslipAttendanceView,
  buildPayslipSalaryView,
  buildPayslipStatusTimeline,
} from '@features/payroll-management/shared/utils/payslip-list-view.util';

@Component({
  selector: 'app-get-payslip',
  imports: [
    PageHeaderComponent,
    DataTableComponent,
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    SearchFilterComponent,
    PayrollMonthFlowComponent,
    MetricsCardComponent,
    GetMyPayslipComponent,
  ],
  templateUrl: './get-payslip.component.html',
  styleUrl: './get-payslip.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetPayslipComponent implements OnInit {
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dataTableService = inject(TableService);
  private readonly payrollService = inject(PayrollService);
  private readonly loadingService = inject(LoadingService);
  private readonly galleryService = inject(GalleryService);
  private readonly tableServerSideFilterAndSortService = inject(
    TableServerSideParamsBuilderService
  );
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly appConfigurationService = inject(AppConfigurationService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly permissionService = inject(AppPermissionService);
  private readonly notificationService = inject(NotificationService);
  private readonly drawerService = inject(DrawerService);
  private readonly searchFilter = viewChild(SearchFilterComponent);
  private readonly financialYearService = inject(FinancialYearService);

  /**
   * Employees and drivers get their own payslips as month cards (the API returns only theirs);
   * office roles get everyone's in the table. A role switch reloads the app, so this is fixed.
   */
  protected readonly selfView = this.authService.isActiveRoleEmployeeLike();

  protected table!: IEnhancedTable;
  protected tableFilterData!: TableLazyLoadEvent;
  protected searchFilterConfig!: ITableSearchFilterFormConfig;

  protected readonly APP_CONFIG = APP_CONFIG;

  protected pageHeaderConfig = computed(() => this.getPageHeaderConfig());

  // ── Month workflow (generate → review & approve → pay) ──
  protected readonly showFlow = this.permissionService.hasAnyPermission(
    PAYROLL_FLOW_PERMISSIONS
  );
  /** Month of the metrics and steps: the latest payslip month, or the one picked in the filter. */
  private readonly defaultFlowMonth = this.startOfMonth(
    getPayslipCutoffMaxDate()
  );
  protected readonly flowMonth = signal(this.defaultFlowMonth);
  protected readonly flowSummary =
    signal<IPayrollMonthSummaryResponseDto | null>(null);
  protected readonly flowLoading = signal(false);
  private flowRequest?: Subscription;
  /** Month the list is filtered to (start of month, ms), null = all months. */
  private readonly listMonth = signal<number | null>(null);

  /** Metric cards of the workflow month; clicking one lists that month in that status. */
  protected readonly metricGroups = computed<IMetricGroup[]>(() =>
    buildPayrollMonthMetricGroups(
      this.flowSummary(),
      formatDate(
        this.flowMonth(),
        APP_CONFIG.DATE_FORMATS.MONTH_YEAR_LONG,
        APP_CONFIG.DATE_FORMATS.DISPLAY_LOCALE
      ),
      value =>
        formatCurrency(
          value,
          APP_CONFIG.NUMBER_FORMATS.LOCALE,
          APP_CONFIG.CURRENCY_CONFIG.SYMBOL,
          APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
          APP_CONFIG.NUMBER_FORMATS.WITH_DECIMALS
        ),
      this.flowLoading()
    )
  );

  /** The list filter, with the workflow month added to every metric click. */
  protected readonly metricFilterTarget: IMetricFilterTarget = {
    canApplyMetricFilter: filter =>
      this.searchFilter()?.canApplyMetricFilter(filter) ?? false,
    isMetricFilterActive: filter =>
      this.listMonth() === this.flowMonth().getTime() &&
      (this.searchFilter()?.isMetricFilterActive(filter) ?? false),
    applyMetricFilter: filter => this.onMetricFilter(filter),
  };

  constructor() {
    // Another FY picked: the workflow moves to that FY's latest month.
    effect(() => {
      const range = this.financialYearService.selectedFinancialYearRange();
      untracked(() => this.followFinancialYear(range));
    });
  }

  ngOnInit(): void {
    if (this.selfView) {
      return;
    }
    const loggedInUserId = this.authService.getCurrentUser()?.userId;
    this.table = this.dataTableService.createTable(
      createPayslipTableEnhancedConfig(loggedInUserId)
    );
    this.searchFilterConfig = SEARCH_FILTER_PAYSLIP_FORM_CONFIG;
    if (this.showFlow) {
      this.loadFlowSummary();
    }
  }

  private loadPayslipList(): void {
    this.table.setLoading(true);
    const paramData = this.prepareParamData();

    this.payrollService
      .getPayslipList(paramData)
      .pipe(
        finalize(() => this.table.setLoading(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IPayslipGetResponseDto) => {
          const { records, totalRecords } = response;
          this.appConfigurationService.runAfterTouchedConfiguration(
            () => this.mapTableData(records),
            mappedData => this.table.setData(mappedData)
          );
          this.table.updateTableConfig({ totalRecords });
          this.logger.info(PAYROLL_MESSAGES.SUCCESS.PAYSLIP_LIST_LOADED);
        },
        error: error => {
          this.table.setLoadError();
          this.logger.error(
            PAYROLL_MESSAGES.ERROR.PAYSLIP_LIST_LOAD_FAILED,
            error
          );
        },
      });
  }

  private prepareParamData(): IPayslipGetFormDto {
    const params =
      this.tableServerSideFilterAndSortService.buildQueryParams<IPayslipGetFormDto>(
        this.tableFilterData,
        this.table.getHeaders()
      );
    const range = this.financialYearService.selectedFinancialYearRange();
    const { monthYear, ...rest } = params;
    // A month left over from another FY is dropped; the FY alone then applies.
    const keepMonth =
      monthYear instanceof Date && isDateInFinancialYear(monthYear, range);

    return {
      ...rest,
      ...(keepMonth ? { monthYear } : {}),
      financialYear: this.financialYearService.selectedApiFinancialYear(),
    };
  }

  private mapTableData(response: IPayslipGetBaseResponseDto[]): IPayslip[] {
    return response.map((record: IPayslipGetBaseResponseDto) => {
      return {
        id: record.id,
        employeeName:
          `${record.user?.firstName ?? ''} ${record.user?.lastName ?? ''}`.trim(),
        employeeCode: record.user?.employeeId ?? '',
        period: formatMonthYear(record.month, record.year),
        attendanceDetails: buildPayslipAttendanceView(record),
        salaryDetails: buildPayslipSalaryView(record),
        statusTimeline: buildPayslipStatusTimeline(record),
        grossEarnings: record.grossEarnings,
        totalDeductions: record.totalDeductions,
        netPayable: record.netPayable,
        status: record.status,
        viewPayslip: [record.id],
        originalRawData: record,
      };
    });
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadPayslipList();
  }

  protected handlePayslipTableActionClick(
    event: ITableActionClickEvent<IPayslipGetBaseResponseDto>,
    isBulk: boolean
  ): void {
    const { actionType, selectedRows } = event;
    const [selectedFirstRow] = selectedRows;
    this.logger.logUserAction('Payslip action clicked', {
      actionType,
      selectedFirstRow,
    });

    if (actionType === EButtonActionType.WORKFLOW_JOURNEY) {
      this.openTimelineDrawer(selectedFirstRow);
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const dynamicComponentInputs: any = {
      selectedRecord: selectedRows,
      onSuccess: () => {
        this.refreshAll();
      },
    };

    if (
      actionType === EButtonActionType.PAID ||
      actionType === EButtonActionType.CANCEL ||
      actionType === EButtonActionType.APPROVE ||
      actionType === EButtonActionType.GENERATE
    ) {
      dynamicComponentInputs.dialogActionType = actionType;
    }

    const isEdit = actionType === EButtonActionType.EDIT;
    const recordDetail = isEdit
      ? null
      : this.preparePayslipRecordDetail(selectedFirstRow);

    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      PAYROLL_ACTION_CONFIG_MAP[actionType],
      recordDetail,
      isBulk,
      !isBulk && !isEdit,
      dynamicComponentInputs
    );
  }

  /** Everything that happened to a payslip, in the activity timeline drawer. */
  // Row actions hand over the API record itself, not the mapped list row.
  private openTimelineDrawer(
    raw: IPayslipGetBaseResponseDto | undefined
  ): void {
    if (!raw?.id) {
      return;
    }
    const name =
      `${raw.user?.firstName ?? ''} ${raw.user?.lastName ?? ''}`.trim();
    this.drawerService.showDrawer(PayslipTimelineDrawerComponent, {
      header: 'Activity Timeline',
      subtitle: 'Generated, edited, approved and paid: who did what and when',
      size: EDrawerSize.SMALL,
      componentData: {
        payslipId: raw.id,
        employeeName: name || '—',
        subtitle: [raw.user?.employeeId, formatMonthYear(raw.month, raw.year)]
          .filter(Boolean)
          .join(' · '),
        fallbackSteps: buildPayslipStatusTimeline(raw),
      },
    });
  }

  protected handleAttachmentClick(event: Record<string, unknown>): void {
    const payslip = event as IPayslipGetBaseResponseDto;
    if (!payslip.id) {
      return;
    }
    this.showPayslip(payslip);
  }

  private preparePayslipRecordDetail(
    selectedRow: IPayslipGetBaseResponseDto
  ): IDataViewDetailsWithEntity {
    const entryData: IDataViewDetails['entryData'] = [
      {
        label: 'Period',
        value: formatMonthYear(selectedRow.month, selectedRow.year),
      },
      {
        label: 'Gross Earnings',
        value: selectedRow.grossEarnings,
        type: EDataType.CURRENCY,
        format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
      },
      {
        label: 'Total Deductions',
        value: selectedRow.totalDeductions,
        type: EDataType.CURRENCY,
        format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
      },
      {
        label: 'Net Payable',
        value: selectedRow.netPayable,
        type: EDataType.CURRENCY,
        format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
      },
    ];
    return {
      details: [
        {
          status: {
            approvalStatus: getMappedValueFromArrayOfObjects(
              this.appConfigurationService.payrollStatus(),
              selectedRow.status
            ),
          },
          entryData,
        },
      ],
      entity: {
        name: `${selectedRow.user?.firstName ?? ''} ${selectedRow.user?.lastName ?? ''}`,
        subtitle: selectedRow.user?.employeeId ?? '',
      },
    };
  }

  private generatePayroll(): void {
    this.logger.logUserAction('Generating payroll');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const dynamicComponentInputs: any = {
      onSuccess: () => {
        this.refreshAll();
      },
    };
    this.confirmationDialogService.showConfirmationDialog(
      EButtonActionType.GENERATE,
      PAYROLL_ACTION_CONFIG_MAP[EButtonActionType.GENERATE],
      undefined,
      false,
      false,
      dynamicComponentInputs
    );
  }

  private showPayslip(payslip: IPayslipGetBaseResponseDto): void {
    this.logger.logUserAction('Opening payslip', payslip);

    this.loadingService.show({
      title: PAYROLL_MESSAGES.LOADING.PAYSLIP_DETAIL,
      message: PAYROLL_MESSAGES.LOADING_MESSAGES.PAYSLIP_DETAIL,
    });

    this.payrollService
      .getPayslipBlob(payslip.id)
      .pipe(
        finalize(() => {
          this.loadingService.hide();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (blob: Blob) => {
          const blobUrl = URL.createObjectURL(blob);
          const galleryMedia: IGalleryInputData[] = [
            {
              mediaKey: `payslip-${payslip.id}.pdf`,
              actualMediaUrl: blobUrl,
            },
          ];
          this.galleryService.show(galleryMedia);
          this.logger.info(PAYROLL_MESSAGES.SUCCESS.PAYSLIP_DETAIL_LOADED, {
            payslipId: payslip.id,
          });
        },
        error: error => {
          this.logger.error(
            PAYROLL_MESSAGES.ERROR.PAYSLIP_DETAIL_LOAD_FAILED,
            error
          );
        },
      });
  }

  // ── Month workflow ──

  private loadFlowSummary(): void {
    this.flowRequest?.unsubscribe();
    this.flowLoading.set(true);
    this.flowRequest = this.payrollService
      .getMonthSummary({ monthYear: this.flowMonth() })
      .pipe(
        finalize(() => this.flowLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: summary => this.flowSummary.set(summary),
        error: error => {
          this.flowSummary.set(null);
          this.logger.error(PAYROLL_MESSAGES.FLOW.SUMMARY_LOAD_FAILED, error);
        },
      });
  }

  private refreshAll(): void {
    this.loadPayslipList();
    if (this.showFlow) {
      this.loadFlowSummary();
    }
  }

  /** Metric clicked: list the payslips of the month in that status; again = whole month. */
  private onMetricFilter(filter: TMetricFilter): void {
    if (this.metricFilterTarget.isMetricFilterActive(filter)) {
      this.searchFilter()?.applyValues({ payrollStatus: null });
      return;
    }
    this.searchFilter()?.applyValues({
      monthYear: this.flowMonth(),
      payrollStatus: null,
      ...filter,
    });
  }

  /** Month picked in the list filter: the workflow follows it. */
  protected onFilterSubmit(values: Record<string, unknown>): void {
    const value = values['monthYear'];
    const picked = value
      ? this.startOfMonth(new Date(value as string | Date))
      : null;
    const month = picked && !Number.isNaN(picked.getTime()) ? picked : null;
    this.listMonth.set(month?.getTime() ?? null);
    // No month in the filter (removed or never set): back to the latest payslip month.
    this.showFlowMonth(month ?? this.latestFlowMonthInFinancialYear());
  }

  /** Filters cleared: the metrics and steps go back to the latest payslip month. */
  protected onFilterReset(): void {
    this.listMonth.set(null);
    this.showFlowMonth(this.latestFlowMonthInFinancialYear());
  }

  private followFinancialYear(range: IFinancialYearRange | null): void {
    const target = this.latestFlowMonthInFinancialYear();
    const current = this.flowMonth();
    if (
      this.selfView ||
      current.getTime() === target.getTime() ||
      isDateInFinancialYear(current, range)
    ) {
      return;
    }
    this.listMonth.set(null);
    this.showFlowMonth(target);
  }

  /**
   * The latest payslip month for the current FY (early April that can still be March);
   * March for an earlier FY, unless the latest payslip month falls inside it.
   * "All" picked: the latest payslip month too.
   */
  private latestFlowMonthInFinancialYear(): Date {
    const range = this.financialYearService.selectedFinancialYearRange();
    if (
      !range ||
      this.financialYearService.isCurrentFinancialYearSelected() ||
      isDateInFinancialYear(this.defaultFlowMonth, range)
    ) {
      return this.defaultFlowMonth;
    }
    return this.startOfMonth(range.endDate);
  }

  /** Points the metrics and steps at a month (reloads only when it changes). */
  private showFlowMonth(month: Date): void {
    if (!this.showFlow || month.getTime() === this.flowMonth().getTime()) {
      return;
    }
    this.flowMonth.set(month);
    this.loadFlowSummary();
  }

  protected onFlowAction(key: TPayrollFlowActionKey): void {
    const month = this.flowMonth();
    switch (key) {
      case 'generate':
        this.confirmationDialogService.showConfirmationDialog(
          EButtonActionType.GENERATE,
          PAYROLL_ACTION_CONFIG_MAP[EButtonActionType.GENERATE],
          undefined,
          false,
          false,
          {
            onSuccess: () => this.refreshAll(),
            prefill: {
              monthYear: month,
              employeeNames: this.flowSummary()?.pendingUserIds ?? [],
            },
          }
        );
        break;
      case 'bulkEdit':
        void this.router.navigate(
          [
            ROUTE_BASE_PATHS.PAYROLL,
            ROUTES.PAYROLL.PAYSLIP,
            ROUTES.PAYROLL.PAYSLIP_BULK_EDIT,
          ],
          {
            queryParams: {
              month: `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`,
            },
          }
        );
        break;
      case 'approve':
        this.actOnMonth(
          EButtonActionType.APPROVE,
          [EPayslipStatus.DRAFT, EPayslipStatus.GENERATED],
          payslipApproveBlockReason,
          PAYROLL_MESSAGES.FLOW.NOTHING_TO_APPROVE
        );
        break;
      case 'pay':
        this.actOnMonth(
          EButtonActionType.PAID,
          [EPayslipStatus.APPROVED],
          payslipPaidBlockReason,
          PAYROLL_MESSAGES.FLOW.NOTHING_TO_PAY
        );
        break;
      default:
        break;
    }
  }

  /** Approve / pay every payslip of the month that is in the right status (not your own). */
  private actOnMonth(
    actionType: EButtonActionType,
    statuses: EPayslipStatus[],
    blockReason: typeof payslipApproveBlockReason,
    nothingMessage: string
  ): void {
    const me = this.authService.getCurrentUser()?.userId;
    this.flowLoading.set(true);
    this.payrollService
      .getPayslipList({
        monthYear: this.flowMonth(),
        page: 1,
        pageSize: PAYROLL_FLOW_PAGE_SIZE,
      })
      .pipe(
        finalize(() => this.flowLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ({ records }) => {
          const rows = records.filter(
            row =>
              statuses.includes(row.status as EPayslipStatus) &&
              !blockReason(row, me)
          );
          if (!rows.length) {
            this.notificationService.info(nothingMessage);
            return;
          }
          this.handlePayslipTableActionClick(
            { actionType, selectedRows: rows },
            true
          );
        },
        error: error =>
          this.logger.error(
            PAYROLL_MESSAGES.ERROR.PAYSLIP_LIST_LOAD_FAILED,
            error
          ),
      });
  }

  private startOfMonth(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), 1);
  }

  protected onHeaderButtonClick(actionName: string): void {
    if (actionName === 'generatePayroll') {
      this.generatePayroll();
    }
    if (actionName === 'downloadMonthlyReport') {
      this.confirmationDialogService.showConfirmationDialog(
        EButtonActionType.DOWNLOAD,
        PAYROLL_ACTION_CONFIG_MAP[EButtonActionType.DOWNLOAD],
        undefined,
        false,
        false,
        { month: this.flowMonth() }
      );
    }
  }

  private getPageHeaderConfig(): IPageHeaderConfig {
    return {
      showFinancialYear: true,
      title: PAYROLL_MESSAGES.PAGE_HEADER.PAYSLIP_MANAGEMENT_TITLE,
      subtitle: PAYROLL_MESSAGES.PAGE_HEADER.PAYSLIP_MANAGEMENT_SUBTITLE,
      showHeaderButton: true,
      headerButtonConfig: [
        {
          ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_1,
          label: 'Generate Payroll',
          actionName: 'generatePayroll',
          permission: [APP_PERMISSION.PAYROLL.GENERATE],
        },
        {
          ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_2,
          icon: ICONS.COMMON.DOWNLOAD,
          label: 'Download Monthly Report',
          actionName: 'downloadMonthlyReport',
          permission: [APP_PERMISSION.PAYROLL.MONTHLY_REPORT],
        },
      ],
    };
  }
}
