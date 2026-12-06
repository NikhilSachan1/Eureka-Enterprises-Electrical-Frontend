import { FinancialYearService } from '@core/services/financial-year.service';
import { clampDateRangeToFinancialYear } from '@shared/utility/financial-year.util';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { AppPermissionService, LoggerService } from '@core/services';
import {
  AppConfigurationService,
  ConfirmationDialogService,
  DrawerService,
  RouterNavigationService,
  TableServerSideParamsBuilderService,
  TableService,
} from '@shared/services';
import { TableLazyLoadEvent } from 'primeng/table';
import { FuelExpenseService } from '../../services/fuel-expense.service';
import { UserDelegationService } from '@features/settings-management/delegation-management/services/user-delegation.service';
import {
  applyManagedUsersToSearchFilter,
  revealEmployeeColumnForManagedUsers,
} from '@features/settings-management/delegation-management/utils/managed-users.util';
import {
  EButtonActionType,
  EDataType,
  ETabMode,
  IDataViewDetails,
  IDataViewDetailsWithEntity,
  IEnhancedTable,
  IMetricGroup,
  IPageHeaderConfig,
  ITabChange,
  ITabItem,
  ITableActionClickEvent,
  ITableSearchFilterFormConfig,
} from '@shared/types';
import {
  IFuelExpenseGetBaseResponseDto,
  IFuelExpenseGetFormDto,
  IFuelExpenseGetResponseDto,
  IFuelExpenseGetStatsResponseDto,
} from '../../types/fuel-expense.dto';
import {
  FUEL_EXPENSE_ACTION_CONFIG_MAP,
  createFuelExpenseTableEnhancedConfig,
  SEARCH_FILTER_FUEL_EXPENSE_FORM_CONFIG,
} from '../../config';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IFuelExpense } from '../../types/fuel-expense.interface';
import { EFuelLedgerView } from '../../types/fuel-expense.enum';
import { APP_CONFIG } from '@core/config';
import { GetFuelExpenseDetailComponent } from '../get-fuel-expense-detail/get-fuel-expense-detail.component';
import { ICONS, ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { COMMON_PAGE_HEADER_ACTIONS } from '@shared/config/common-page-header-actions.config';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { MetricsCardComponent } from '@shared/components/metrics-card/metrics-card.component';
import { SearchFilterComponent } from '@shared/components/search-filter/search-filter.component';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { NavTabsComponent } from '@shared/components/nav-tabs/nav-tabs.component';
import {
  applyGroupMetricValueLoading,
  getMappedValueFromArrayOfObjects,
} from '@shared/utility';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { AuthService } from '@features/auth-management/services/auth.service';

@Component({
  selector: 'app-get-fuel-expense',
  imports: [
    PageHeaderComponent,
    MetricsCardComponent,
    NavTabsComponent,
    SearchFilterComponent,
    DataTableComponent,
    DecimalPipe,
    CurrencyPipe,
  ],
  templateUrl: './get-fuel-expense.component.html',
  styleUrl: './get-fuel-expense.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetFuelExpenseComponent implements OnInit {
  private readonly logger = inject(LoggerService);
  private readonly financialYearService = inject(FinancialYearService);
  private readonly routerNavigationService = inject(RouterNavigationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dataTableService = inject(TableService);
  private readonly fuelExpenseService = inject(FuelExpenseService);
  private readonly userDelegationService = inject(UserDelegationService);

  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly drawerService = inject(DrawerService);
  private readonly tableServerSideFilterAndSortService = inject(
    TableServerSideParamsBuilderService
  );
  private readonly appConfigurationService = inject(AppConfigurationService);
  private readonly appPermissionService = inject(AppPermissionService);
  private readonly authService = inject(AuthService);
  private readonly dataTable = viewChild(DataTableComponent);
  /** Metrics filter the list through it. */
  protected readonly searchFilterRef = viewChild(SearchFilterComponent);

  protected readonly ledgerTabMode = ETabMode.CONTENT;
  protected readonly ledgerTabs: ITabItem[] = [
    {
      route: EFuelLedgerView.EMPLOYEE,
      label: 'Employee Ledger',
      icon: ICONS.COMMON.USERS,
      tooltip: 'Fuel ledger with balances per employee',
    },
    {
      route: EFuelLedgerView.VEHICLE,
      label: 'Vehicle Wise',
      icon: ICONS.COMMON.CAR,
      tooltip: 'Fuel entries of one vehicle, whoever filled it',
    },
  ];

  /** Active tab. Filter values stay; the list reloads for the new view. */
  protected readonly ledgerView = signal<EFuelLedgerView>(
    EFuelLedgerView.EMPLOYEE
  );
  protected readonly isVehicleView = computed(
    () => this.ledgerView() === EFuelLedgerView.VEHICLE
  );

  /** Vehicle filter belongs to the vehicle view; employee and payout filters to the ledger. */
  private readonly employeeViewHiddenFilterFields = new Set<
    keyof IFuelExpenseGetFormDto
  >(['vehicleName']);
  private readonly vehicleViewHiddenFilterFields = new Set<
    keyof IFuelExpenseGetFormDto
  >([
    'employeeName',
    'paidFromAccount',
    'hasPaidFromAccount',
    'approvalStatus',
  ]);

  private readonly hiddenFilterFields = computed(() =>
    this.isVehicleView()
      ? this.vehicleViewHiddenFilterFields
      : this.employeeViewHiddenFilterFields
  );

  protected readonly ledgerFilterVisibleFields = computed(() => {
    if (!this.searchFilterConfig) {
      return undefined;
    }

    const hiddenFields = this.hiddenFilterFields();
    return Object.keys(this.searchFilterConfig.fields).filter(
      fieldName => !hiddenFields.has(fieldName as keyof IFuelExpenseGetFormDto)
    );
  });

  private defaultEmptyMessage = '';
  private defaultEmptyMessageDescription = '';

  /** False until the assigned-vehicle request finishes. A null detail is also the unloaded state. */
  private readonly assignedVehicleResolved = signal(false);

  protected readonly APP_CONFIG = APP_CONFIG;
  protected readonly ICONS = ICONS;

  protected isExtremeEfficiencyDelta(
    percent: number | null | undefined,
    deltaKmPerL: number | null | undefined
  ): boolean {
    if (percent !== null && Math.abs(percent ?? 0) > 500) {
      return true;
    }
    if (deltaKmPerL !== null && Math.abs(deltaKmPerL ?? 0) > 200) {
      return true;
    }
    return false;
  }
  protected table!: IEnhancedTable;
  protected tableFilterData!: TableLazyLoadEvent;
  protected searchFilterConfig?: ITableSearchFilterFormConfig;
  private readonly fuelExpenseStats =
    signal<IFuelExpenseGetStatsResponseDto | null>(null);

  protected pageHeaderConfig = computed(() => this.getPageHeaderConfig());
  protected metricGroups = computed(() => this.getMetricGroups());
  protected readonly payNowClosingBalance = signal<number | null>(null);
  protected readonly payNowClosingBalanceAbs = computed(() =>
    Math.abs(this.payNowClosingBalance() ?? 0)
  );
  protected readonly payNowEmployeeId = signal<string | null>(null);
  protected showPayNowButton = computed(
    () =>
      this.appPermissionService.hasPermission(
        APP_PERMISSION.EXPENSE.REIMBURSE
      ) &&
      this.payNowEmployeeId() !== null &&
      (this.payNowClosingBalance() ?? 0) < 0
  );

  ngOnInit(): void {
    this.resolveAssignedVehicle();
    const loggedInUserId = this.authService.getCurrentUser()?.userId;
    this.table = this.dataTableService.createTable(
      createFuelExpenseTableEnhancedConfig(loggedInUserId)
    );
    const managedUsers = this.userDelegationService.managedUsersFor('fuel');
    this.searchFilterConfig = applyManagedUsersToSearchFilter(
      SEARCH_FILTER_FUEL_EXPENSE_FORM_CONFIG,
      managedUsers,
      this.userDelegationService.managesEveryone('fuel')
    );
    this.table.updateHeaders(
      revealEmployeeColumnForManagedUsers(this.table.getHeaders(), managedUsers)
    );
    const { emptyMessage, emptyMessageDescription } = this.table.tableConfig();
    this.defaultEmptyMessage = emptyMessage;
    this.defaultEmptyMessageDescription = emptyMessageDescription;
  }

  protected onLedgerTabChanged(change: ITabChange): void {
    const view =
      change.tab.route === EFuelLedgerView.VEHICLE
        ? EFuelLedgerView.VEHICLE
        : EFuelLedgerView.EMPLOYEE;

    if (view === this.ledgerView()) {
      return;
    }

    this.ledgerView.set(view);

    if (!this.tableFilterData) {
      return;
    }

    const table = this.dataTable()?.dt();
    if (table) {
      table.first = 0;
    }
    this.tableFilterData = { ...this.tableFilterData, first: 0 };
    this.loadFuelExpenseList();
  }

  private resolveAssignedVehicle(): void {
    this.appConfigurationService
      .loadLinkedUserVehicleDetailForCurrentUser()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.assignedVehicleResolved.set(true);
      });
  }

  private hasLinkedVehicle(): boolean {
    const linked = this.appConfigurationService.linkedUserVehicleDetail();
    return !!linked?.vehicle && Object.keys(linked.vehicle).length > 0;
  }

  private loadFuelExpenseList(): void {
    this.payNowClosingBalance.set(null);
    this.payNowEmployeeId.set(null);
    const paramData = this.prepareParamData();

    if (this.isVehicleView() && !paramData.vehicleName) {
      this.showSelectVehiclePrompt();
      return;
    }

    this.table.updateTableConfig({
      emptyMessage: this.defaultEmptyMessage,
      emptyMessageDescription: this.defaultEmptyMessageDescription,
    });
    this.table.setLoading(true);

    this.fuelExpenseService
      .getFuelExpenseList(paramData)
      .pipe(
        finalize(() => this.table.setLoading(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IFuelExpenseGetResponseDto) => {
          const { records, stats, totalRecords } = response;

          this.appConfigurationService.runAfterTouchedConfiguration(
            () => this.mapTableData(records),
            mappedData => this.table.setData(mappedData)
          );
          this.table.updateTableConfig({ totalRecords });
          this.fuelExpenseStats.set(stats);
          const employeeId = paramData.employeeName;

          if (!this.isVehicleView() && employeeId?.length === 1) {
            this.payNowClosingBalance.set(stats.balances.closingBalance);
            this.payNowEmployeeId.set(employeeId[0]);
          } else {
            this.payNowClosingBalance.set(null);
            this.payNowEmployeeId.set(null);
          }
          this.logger.logUserAction('Fuel expense records loaded successfully');
        },
        error: error => {
          this.table.setLoadError();
          this.fuelExpenseStats.set(null);
          this.payNowClosingBalance.set(null);
          this.payNowEmployeeId.set(null);
          this.logger.logUserAction(
            'Failed to load fuel expense records',
            error
          );
        },
      });
  }

  private prepareParamData(): IFuelExpenseGetFormDto {
    const params =
      this.tableServerSideFilterAndSortService.buildQueryParams<IFuelExpenseGetFormDto>(
        this.tableFilterData,
        this.table.getHeaders()
      );

    for (const fieldName of this.hiddenFilterFields()) {
      delete params[fieldName];
    }

    return {
      ...params,
      fuelExpenseDate: clampDateRangeToFinancialYear(
        params.fuelExpenseDate,
        this.financialYearService.selectedFinancialYearRange()
      ),
    };
  }

  /** Vehicle view needs a vehicle; without one it would just repeat the employee ledger. */
  private showSelectVehiclePrompt(): void {
    this.table.setData([]);
    this.table.updateTableConfig({
      totalRecords: 0,
      emptyMessage: 'Select a vehicle to see its fuel entries.',
      emptyMessageDescription:
        'Choose a vehicle in the filter above and press Search.',
    });
    this.fuelExpenseStats.set(null);
    this.table.setLoading(false);
  }

  private mapTableData(
    response: IFuelExpenseGetBaseResponseDto[]
  ): IFuelExpense[] {
    return response.map((record: IFuelExpenseGetBaseResponseDto) => {
      return {
        id: record.id,
        fuelFillDate: record.fillDate,
        approvalStatus: getMappedValueFromArrayOfObjects(
          this.appConfigurationService.approvalStatus(),
          record.approvalStatus
        ),
        employeeName: `${record.user.firstName} ${record.user.lastName}`,
        employeeCode: record.user.employeeId,
        vehicle: {
          registrationNumber: record.vehicle?.registrationNo ?? '',
          vehicleModel: record.vehicle?.model ?? '',
        },
        fuelAmount: record.fuelAmount,
        paymentMode: getMappedValueFromArrayOfObjects(
          this.appConfigurationService.fuelExpensePaymentMethods(),
          record.paymentMode
        ),
        fileKeys: record.fileKeys,
        transactionType: record.transactionType,
        description: record.description,
        originalRawData: record,
      };
    });
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadFuelExpenseList();
  }

  protected onPayNowClick(): void {
    const amount = this.payNowClosingBalance();
    const employeeId = this.payNowEmployeeId();
    if (amount === null || employeeId === null || amount >= 0) {
      return;
    }
    void this.routerNavigationService.navigateWithQueryParams(
      [
        ROUTE_BASE_PATHS.TRANSPORT,
        ROUTE_BASE_PATHS.FUEL,
        ROUTES.FUEL.REIMBURSEMENT,
      ],
      {
        employeeName: employeeId,
        expenseAmount: Math.abs(amount),
      }
    );
  }

  private balanceAmountSubtitle(amount: number): string {
    const n = Number(amount);
    if (!Number.isFinite(n) || n === 0) {
      return 'No net advance or amount due';
    }
    if (n > 0) {
      return 'Paid extra';
    }
    if (this.authService.isActiveRoleManagerial()) {
      return 'Payable to employee';
    }
    return 'Receivable from company';
  }

  // Grouped metrics layout
  private getMetricGroups(): IMetricGroup[] {
    const stats = this.fuelExpenseStats();
    const loading = this.table.loading();

    const groups: IMetricGroup[] = [
      {
        id: 'approval',
        title: 'Approval Status',
        icon: ICONS.ACTIONS.CHECK_CIRCLE,
        metrics: [
          {
            label: 'Total',
            value: stats?.approval?.total ?? 0,
            filter: { approvalStatus: null },
          },
          {
            label: 'Approved',
            value: stats?.approval?.approved ?? 0,
            filter: { approvalStatus: 'approved' },
          },
          {
            label: 'Pending',
            value: stats?.approval?.pending ?? 0,
            filter: { approvalStatus: 'pending' },
          },
          {
            label: 'Rejected',
            value: stats?.approval?.rejected ?? 0,
            filter: { approvalStatus: 'rejected' },
          },
        ],
      },
      {
        id: 'balance',
        title: 'Balance',
        icon: ICONS.PAYROLL.WALLET,
        metrics: [
          {
            label: 'Opening Balance',
            value: Math.abs(stats?.projectedBalances?.openingBalance ?? 0),
            subtitle: stats
              ? this.balanceAmountSubtitle(
                  stats.projectedBalances.openingBalance
                )
              : undefined,
            type: EDataType.CURRENCY,
            format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
          },
          {
            label: 'Closing Balance',
            value: Math.abs(stats?.projectedBalances?.closingBalance ?? 0),
            subtitle: stats
              ? this.balanceAmountSubtitle(
                  stats.projectedBalances.closingBalance
                )
              : undefined,
            type: EDataType.CURRENCY,
            format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
          },
          {
            label: 'Approved Opening Balance',
            value: Math.abs(stats?.balances?.openingBalance ?? 0),
            subtitle: stats
              ? this.balanceAmountSubtitle(stats.balances.openingBalance)
              : undefined,
            type: EDataType.CURRENCY,
            format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
          },
          {
            label: 'Approved Closing Balance',
            value: Math.abs(stats?.balances?.closingBalance ?? 0),
            subtitle: stats
              ? this.balanceAmountSubtitle(stats.balances.closingBalance)
              : undefined,
            type: EDataType.CURRENCY,
            format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
          },
        ],
      },
      {
        id: 'transactions',
        title: 'Transactions',
        icon: ICONS.COMMON.ARROW_RIGHT_LEFT,
        metrics: [
          {
            label: 'Total Debit',
            value: stats?.projectedBalances?.periodDebit ?? 0,
            type: EDataType.CURRENCY,
            format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
          },
          {
            label: 'Total Credit',
            value: stats?.projectedBalances?.periodCredit ?? 0,
            type: EDataType.CURRENCY,
            format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
          },
          {
            label: 'Approved Debit',
            value: stats?.balances?.periodDebit ?? 0,
            type: EDataType.CURRENCY,
            format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
          },
          {
            label: 'Total Petro Card Debit Approved',
            value: stats?.balances?.totalPetroCardDebitApproved ?? 0,
            type: EDataType.CURRENCY,
            format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
          },
          {
            label: 'Total Petro Card Debit',
            value: stats?.balances?.totalPetroCardExpense ?? 0,
            type: EDataType.CURRENCY,
            format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
          },
        ],
      },
    ];

    return applyGroupMetricValueLoading(groups, loading);
  }

  protected handleFuelExpenseTableActionClick(
    event: ITableActionClickEvent<IFuelExpenseGetBaseResponseDto>,
    isBulk: boolean
  ): void {
    const { actionType, selectedRows } = event;
    const [selectedFirstRow] = selectedRows;

    if (actionType === EButtonActionType.VIEW) {
      this.showFuelExpenseDetailsDrawer(selectedFirstRow);
      return;
    }

    if (actionType === EButtonActionType.EDIT) {
      this.navigateToEditFuelExpense(selectedFirstRow.id);
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const dynamicComponentInputs: any = {
      selectedRecord: selectedRows,
      onSuccess: () => {
        this.loadFuelExpenseList();
      },
    };

    if (
      actionType === EButtonActionType.APPROVE ||
      actionType === EButtonActionType.REJECT
    ) {
      dynamicComponentInputs.dialogActionType = actionType;
    }

    const recordDetail = this.prepareFuelExpenseRecordDetail(selectedFirstRow);

    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      FUEL_EXPENSE_ACTION_CONFIG_MAP[actionType],
      recordDetail,
      isBulk,
      !isBulk,
      dynamicComponentInputs
    );
  }

  private prepareFuelExpenseRecordDetail(
    selectedRow: IFuelExpenseGetBaseResponseDto
  ): IDataViewDetailsWithEntity {
    const entryData: IDataViewDetails['entryData'] = [
      {
        label: 'Date',
        value: selectedRow.fillDate,
        type: EDataType.DATE,
        format: APP_CONFIG.DATE_FORMATS.DEFAULT,
      },
      {
        label: 'Amount',
        value: selectedRow.fuelAmount,
        type: EDataType.CURRENCY,
        format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
        metadata: {
          transactionType: selectedRow.transactionType,
        },
      },
      {
        label: 'Payment Mode',
        value: getMappedValueFromArrayOfObjects(
          this.appConfigurationService.fuelExpensePaymentMethods(),
          selectedRow.paymentMode
        ),
      },
      {
        label: 'Car Meter Reading',
        value: selectedRow.odometerKm,
        suffix: 'km',
        type: EDataType.NUMBER,
        format: APP_CONFIG.NUMBER_FORMATS.FLEXIBLE_DECIMALS,
      },
      {
        label: 'Fuel',
        value: selectedRow.fuelLiters,
        suffix: 'L',
        type: EDataType.NUMBER,
        format: APP_CONFIG.NUMBER_FORMATS.FLEXIBLE_DECIMALS,
      },
      {
        label: 'Attachment(s)',
        value: selectedRow.fileKeys,
        type: EDataType.ATTACHMENTS,
      },
    ];
    return {
      details: [
        {
          status: {
            entryType: selectedRow.expenseEntryType,
            approvalStatus: getMappedValueFromArrayOfObjects(
              this.appConfigurationService.approvalStatus(),
              selectedRow.approvalStatus
            ),
          },
          entryData,
        },
      ],
      entity: {
        name: `${selectedRow.user.firstName} ${selectedRow.user.lastName}`,
        subtitle: selectedRow.user.employeeId,
      },
    };
  }

  private showFuelExpenseDetailsDrawer(
    rowData: IFuelExpenseGetBaseResponseDto
  ): void {
    this.logger.logUserAction('Opening fuel expense details drawer', rowData);

    this.drawerService.showDrawer(GetFuelExpenseDetailComponent, {
      header: `Fuel Expense Details`,
      subtitle: `Detailed view of fuel expense`,
      componentData: {
        fuelExpense: rowData,
      },
    });
  }

  private navigateToEditFuelExpense(fuelExpenseId: string): void {
    try {
      const routeSegments = [
        ROUTE_BASE_PATHS.TRANSPORT,
        ROUTE_BASE_PATHS.FUEL,
        ROUTES.FUEL.EDIT,
        fuelExpenseId,
      ];

      void this.routerNavigationService.navigateToRoute(routeSegments);
    } catch (error) {
      this.logger.logUserAction(
        'Navigation error while editing fuel expense',
        error
      );
    }
  }

  protected onHeaderButtonClick(actionName: string): void {
    let navigationRoute: string[] = [];
    if (actionName === 'forceFuelExpense') {
      navigationRoute = [
        ROUTE_BASE_PATHS.TRANSPORT,
        ROUTE_BASE_PATHS.FUEL,
        ROUTES.FUEL.FORCE,
      ];
    } else if (actionName === 'addFuelExpense') {
      navigationRoute = [
        ROUTE_BASE_PATHS.TRANSPORT,
        ROUTE_BASE_PATHS.FUEL,
        ROUTES.FUEL.ADD,
      ];
    } else if (actionName === 'reimburseFuelExpense') {
      navigationRoute = [
        ROUTE_BASE_PATHS.TRANSPORT,
        ROUTE_BASE_PATHS.FUEL,
        ROUTES.FUEL.REIMBURSEMENT,
      ];
    }
    const success =
      this.routerNavigationService.navigateToRoute(navigationRoute);

    if (!success) {
      this.logger.logUserAction(
        'Navigation failed for header button',
        navigationRoute
      );
    }
  }

  private getPageHeaderConfig(): IPageHeaderConfig {
    const resolved = this.assignedVehicleResolved();
    const hasVehicle = this.hasLinkedVehicle();
    const noAssignedVehicle = resolved && !hasVehicle;

    return {
      showFinancialYear: true,
      title: 'Fuel Expense Management',
      subtitle: 'Manage fuel expense records',
      showHeaderButton: true,
      headerButtonConfig: [
        {
          ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_2,
          label: 'Reimburse Fuel Expense',
          icon: ICONS.PAYROLL.WALLET,
          actionName: 'reimburseFuelExpense',
          permission: [APP_PERMISSION.FUEL_EXPENSE.REIMBURSE],
        },
        {
          ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_1,
          label: 'Force Fuel Expense',
          icon: ICONS.COMMON.FORCE,
          actionName: 'forceFuelExpense',
          permission: [APP_PERMISSION.FUEL_EXPENSE.FORCE],
        },
        {
          ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_1,
          label: 'Add Fuel Expense',
          showInEmptyState: true,
          icon: ICONS.COMMON.PLUS,
          actionName: 'addFuelExpense',
          permission: [APP_PERMISSION.FUEL_EXPENSE.ADD],
          disabled: !resolved || !hasVehicle,
          disabledTooltip: noAssignedVehicle
            ? 'You have no vehicle assigned. Fuel expense can only be added when at least one vehicle is assigned to you.'
            : !resolved
              ? 'Checking your assigned vehicle…'
              : undefined,
        },
      ],
    };
  }
}
