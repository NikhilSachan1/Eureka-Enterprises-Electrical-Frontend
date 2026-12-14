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
  AvatarService,
  ConfirmationDialogService,
  DrawerService,
  GalleryService,
  RouterNavigationService,
  TableServerSideParamsBuilderService,
  TableService,
} from '@shared/services';
import { VehicleService } from '../../services/vehicle.service';
import {
  EButtonActionType,
  EDataType,
  ETabMode,
  ETableActionTypeValue,
  IDataViewDetails,
  IDataViewDetailsWithEntity,
  IEnhancedTable,
  IGalleryInputData,
  IMetricGroup,
  IPageHeaderConfig,
  ITabChange,
  ITabItem,
  ITableActionClickEvent,
  ITableSearchFilterFormConfig,
} from '@shared/types';
import { ICONS, ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { TableLazyLoadEvent } from 'primeng/table';
import {
  IVehicleGetBaseResponseDto,
  IvehicleGetFormDto,
  IVehicleGetResponseDto,
  IVehicleGetStatsResponseDto,
} from '../../types/vehicle.dto';
import {
  buildVehicleHolderSummary,
  buildVehicleGroupActionOptions,
  buildVehicleRequestResponseOptions,
  VEHICLE_ACTION_GROUPS,
  createVehicleTableEnhancedConfig,
  getVehicleActionDialogConfig,
  isVehicleReturnPending,
  SEARCH_FILTER_VEHICLE_FORM_CONFIG,
} from '../../config';
import { AuthService } from '@features/auth-management/services/auth.service';
import { finalize, forkJoin, map } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IVehicle } from '../../types/vehicle.interface';
import {
  applyGroupMetricValueLoading,
  getMappedValueFromArrayOfObjects,
  canRespondToReturns,
  canSeeHandoverScopeTabs,
} from '@shared/utility';
import { GetVehicleDetailComponent } from '../get-vehicle-detail/get-vehicle-detail.component';
import { COMMON_PAGE_HEADER_ACTIONS } from '@shared/config/common-page-header-actions.config';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { MetricsCardComponent } from '@shared/components/metrics-card/metrics-card.component';
import { NavTabsComponent } from '@shared/components/nav-tabs/nav-tabs.component';
import { SearchFilterComponent } from '@shared/components/search-filter/search-filter.component';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { APP_CONFIG } from '@core/config';
import { DatePipe, DecimalPipe, NgTemplateOutlet } from '@angular/common';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { EVehicleScope } from '../../types/vehicle.enum';
import { FUEL_LEDGER_VEHICLE_TAB_INDEX } from '@features/transport-management/fuel-expense-management/types/fuel-expense.enum';

@Component({
  selector: 'app-get-vehicle',
  imports: [
    NgTemplateOutlet,
    PageHeaderComponent,
    MetricsCardComponent,
    NavTabsComponent,
    SearchFilterComponent,
    DataTableComponent,
    DatePipe,
    DecimalPipe,
  ],
  templateUrl: './get-vehicle.component.html',
  styleUrl: './get-vehicle.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetVehicleComponent implements OnInit {
  private readonly allowedLatestEventTypes = new Set<string>([
    ETableActionTypeValue.HANDOVER_ACCEPTED,
    ETableActionTypeValue.HANDOVER_CANCELLED,
    ETableActionTypeValue.HANDOVER_INITIATED,
    ETableActionTypeValue.HANDOVER_REJECTED,
    ETableActionTypeValue.RETURN_INITIATED,
    ETableActionTypeValue.RETURN_ACCEPTED,
    ETableActionTypeValue.RETURN_REJECTED,
    ETableActionTypeValue.RETURN_CANCELLED,
  ]);

  protected readonly ICONS = ICONS;

  private readonly logger = inject(LoggerService);
  private readonly routerNavigationService = inject(RouterNavigationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dataTableService = inject(TableService);
  private readonly vehicleService = inject(VehicleService);

  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly drawerService = inject(DrawerService);
  private readonly tableServerSideFilterAndSortService = inject(
    TableServerSideParamsBuilderService
  );
  private readonly appConfigurationService = inject(AppConfigurationService);
  private readonly authService = inject(AuthService);
  private readonly appPermissionService = inject(AppPermissionService);
  private readonly galleryService = inject(GalleryService);
  private readonly avatarService = inject(AvatarService);
  private readonly dataTable = viewChild(DataTableComponent);
  /** Metrics filter the list through it. */
  protected readonly searchFilterRef = viewChild(SearchFilterComponent);

  protected readonly vehicleTabMode = ETabMode.CONTENT;
  private readonly vehicleScopeCounts = signal<
    Partial<Record<EVehicleScope, number>>
  >({});
  protected readonly vehicleScopeTabs = computed<ITabItem[]>(() => {
    const counts = this.vehicleScopeCounts();
    const showTabs = this.canSeeScopeTabs();

    return [
      {
        route: EVehicleScope.MY,
        label: 'My Vehicles',
        icon: ICONS.COMMON.USER,
        tooltip: 'Vehicles assigned to you',
        badge: counts[EVehicleScope.MY],
        visible: showTabs,
      },
      {
        route: EVehicleScope.ALL,
        label: 'All Vehicles',
        icon: ICONS.COMMON.USERS,
        tooltip: 'Every vehicle record',
        badge: counts[EVehicleScope.ALL],
        visible: showTabs,
      },
      {
        route: EVehicleScope.PENDING,
        label: 'Your Pending',
        icon: ICONS.ACTIONS.SEND,
        tooltip: 'Handovers and returns waiting for you',
        badge: counts[EVehicleScope.PENDING],
        visible: showTabs,
      },
    ];
  });

  protected readonly showVehicleScopeTabs = computed(() =>
    this.vehicleScopeTabs().some(tab => tab.visible !== false)
  );

  /** Active tab. Filter values stay; the list reloads for the new scope. */
  protected readonly vehicleScope = signal<EVehicleScope>(EVehicleScope.ALL);

  /** On My Vehicles every record is assigned to the logged-in user, so these add nothing. */
  private readonly myVehiclesHiddenFilterFields = new Set([
    'vehicleAssignee',
    'vehicleStatus',
  ]);

  private readonly pendingVehiclesHiddenFilterFields = new Set([
    'vehicleStatus',
  ]);

  protected readonly vehicleFilterVisibleFields = computed(() => {
    const hiddenFields =
      this.vehicleScope() === EVehicleScope.MY
        ? this.myVehiclesHiddenFilterFields
        : this.vehicleScope() === EVehicleScope.PENDING
          ? this.pendingVehiclesHiddenFilterFields
          : null;

    if (!hiddenFields) {
      return undefined;
    }

    return Object.keys(SEARCH_FILTER_VEHICLE_FORM_CONFIG.fields).filter(
      fieldName => !hiddenFields.has(fieldName)
    );
  });

  protected table!: IEnhancedTable;
  protected tableFilterData!: TableLazyLoadEvent;
  protected searchFilterConfig!: ITableSearchFilterFormConfig;
  private readonly vehicleStats = signal<IVehicleGetStatsResponseDto | null>(
    null
  );

  protected readonly ALL_APP_CONFIG = APP_CONFIG;

  protected pageHeaderConfig = computed(() => this.getPageHeaderConfig());
  protected metricGroups = computed(() => this.getMetricGroups());

  protected onVehicleScopeTabChanged(change: ITabChange): void {
    const scope = Object.values(EVehicleScope).includes(
      change.tab.route as EVehicleScope
    )
      ? (change.tab.route as EVehicleScope)
      : EVehicleScope.ALL;

    if (scope === this.vehicleScope()) {
      return;
    }

    this.vehicleScope.set(scope);
    this.reloadForScopeChange();
  }

  private reloadForScopeChange(): void {
    if (!this.tableFilterData) {
      return;
    }

    const table = this.dataTable()?.dt();
    if (table) {
      table.first = 0;
    }

    this.tableFilterData = {
      ...this.tableFilterData,
      first: 0,
    };
    this.loadVehicleList();
  }

  ngOnInit(): void {
    const loggedInUserId = this.authService.getCurrentUser()?.userId;
    this.table = this.dataTableService.createTable(
      createVehicleTableEnhancedConfig(loggedInUserId, permission =>
        this.appPermissionService.hasPermission(permission)
      )
    );
    this.searchFilterConfig = SEARCH_FILTER_VEHICLE_FORM_CONFIG;
    this.loadVehicleScopeCounts();
  }

  /** Office staff who may answer a return to office. Returns wait on them, so they get a pending tab too. */
  private canRespondToReturns(): boolean {
    return canRespondToReturns('vehicle', permission =>
      this.appPermissionService.hasPermission(permission)
    );
  }

  /**
   * Pending means waiting on this user: handovers sent to them and, for office staff who may answer
   * returns, returns to office started by someone else.
   */
  private applyPendingForUser(
    params: IvehicleGetFormDto,
    loggedInUserId: string | null | undefined
  ): void {
    if (!loggedInUserId) {
      return;
    }
    // Only users who may respond see the pending tab, and it always narrows to them.
    params.handoverToUser = loggedInUserId;
    if (this.canRespondToReturns()) {
      params.includePendingReturns = true;
    }
  }

  /** My / All / Pending come as a set; shared with the dashboard links, see canSeeHandoverScopeTabs. */
  private canSeeScopeTabs(): boolean {
    this.appPermissionService.getPermissions();
    return canSeeHandoverScopeTabs('vehicle', permission =>
      this.appPermissionService.hasPermission(permission)
    );
  }

  private loadVehicleScopeCounts(): void {
    if (!this.canSeeScopeTabs()) {
      return;
    }
    const scopes = [EVehicleScope.MY, EVehicleScope.ALL, EVehicleScope.PENDING];

    forkJoin(
      scopes.map(scope =>
        this.vehicleService
          .getVehicleList(this.buildScopeCountParams(scope))
          .pipe(
            map(response => ({
              scope,
              totalRecords: response.totalRecords,
            }))
          )
      )
    )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(results => {
        const counts: Partial<Record<EVehicleScope, number>> = {};
        for (const result of results) {
          counts[result.scope] = result.totalRecords;
        }
        this.vehicleScopeCounts.set(counts);
      });
  }

  private buildScopeCountParams(scope: EVehicleScope): IvehicleGetFormDto {
    const loggedInUserId = this.authService.getCurrentUser()?.userId;
    const params: IvehicleGetFormDto = { page: 1, pageSize: 1 };

    if (scope === EVehicleScope.MY && loggedInUserId) {
      params.vehicleAssignee = loggedInUserId;
    }

    if (scope === EVehicleScope.PENDING) {
      params.vehicleStatus = 'INITIATED';
      this.applyPendingForUser(params, loggedInUserId);
    }

    return params;
  }

  private loadVehicleList(): void {
    this.table.setLoading(true);
    const paramData = this.prepareParamData();

    this.vehicleService
      .getVehicleList(paramData)
      .pipe(
        finalize(() => this.table.setLoading(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IVehicleGetResponseDto) => {
          const { records, stats, totalRecords } = response;

          this.appConfigurationService.runAfterTouchedConfiguration(
            () => this.mapTableData(records),
            mappedData => this.table.setData(mappedData)
          );
          this.table.updateTableConfig({ totalRecords });
          this.vehicleStats.set(stats);
          this.logger.logUserAction('Vehicle records loaded successfully');
        },
        error: error => {
          this.table.setLoadError();
          this.vehicleStats.set(null);
          this.logger.logUserAction('Failed to load vehicle records', error);
        },
      });
  }

  private prepareParamData(): IvehicleGetFormDto {
    const params =
      this.tableServerSideFilterAndSortService.buildQueryParams<IvehicleGetFormDto>(
        this.tableFilterData,
        this.table.getHeaders()
      );

    const loggedInUserId = this.authService.getCurrentUser()?.userId;
    if (this.vehicleScope() === EVehicleScope.MY && loggedInUserId) {
      params.vehicleAssignee = loggedInUserId;
    }

    if (this.vehicleScope() === EVehicleScope.PENDING) {
      params.vehicleStatus = 'INITIATED';
    }

    // Only the pending tab narrows to the user. On the other tabs an INITIATED status filter
    // shows every pending request.
    if (this.vehicleScope() === EVehicleScope.PENDING) {
      this.applyPendingForUser(params, loggedInUserId);
    }

    return params;
  }

  private mapTableData(response: IVehicleGetBaseResponseDto[]): IVehicle[] {
    return response.map((record: IVehicleGetBaseResponseDto) => {
      const latestEvent = record.latestEvent
        ? {
            ...record.latestEvent,
            eventTypeCode: record.latestEvent.eventType,
            eventType: this.allowedLatestEventTypes.has(
              record.latestEvent.eventType
            )
              ? getMappedValueFromArrayOfObjects(
                  this.appConfigurationService.vehicleEventStatuses(),
                  record.latestEvent.eventType
                )
              : '',
            fromUserName: record.latestEvent.fromUserUser
              ? `${record.latestEvent.fromUserUser.firstName} ${record.latestEvent.fromUserUser.lastName}`
              : '-',
            toUserName: record.latestEvent.toUserUser
              ? `${record.latestEvent.toUserUser.firstName} ${record.latestEvent.toUserUser.lastName}`
              : '-',
            createdByName: record.latestEvent.createdByUser
              ? `${record.latestEvent.createdByUser.firstName} ${record.latestEvent.createdByUser.lastName}`
              : '-',
          }
        : null;

      return {
        id: record.id,
        vehicleNumber: record.registrationNo,
        vehicleName: `${record.brand} ${record.model}`,
        status: getMappedValueFromArrayOfObjects(
          this.appConfigurationService.vehicleStatuses(),
          record.status
        ),
        vehicleAssigneeName: record.assignedToUser
          ? `${record.assignedToUser.firstName} ${record.assignedToUser.lastName}`
          : null,
        vehicleAssigneeCode: record.assignedToUser?.employeeId ?? null,
        vehicleDocuments: record.documentKeys,
        insuranceStatus: getMappedValueFromArrayOfObjects(
          this.appConfigurationService.vehicleDocumentStatuses(),
          record.insuranceStatus
        ),
        pucStatus: getMappedValueFromArrayOfObjects(
          this.appConfigurationService.vehicleDocumentStatuses(),
          record.pucStatus
        ),
        serviceStatus: getMappedValueFromArrayOfObjects(
          this.appConfigurationService.vehicleServiceStatuses(),
          record.serviceDueStatus
        ),
        petroCardNumber: record.associatedCard?.cardNumber ?? null,
        petroCardName: record.associatedCard?.cardName ?? null,
        latestEvent,
        holderSummary: buildVehicleHolderSummary(record, name =>
          this.avatarService.getConsistentColor(name)
        ),
        originalRawData: record,
      } satisfies IVehicle;
    });
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadVehicleList();
  }

  private getMetricGroups(): IMetricGroup[] {
    const stats = this.vehicleStats();
    const loading = this.table.loading();

    const groups: IMetricGroup[] = [
      {
        id: 'vehicle-overview',
        title: 'Vehicle Overview',
        icon: ICONS.COMMON.CAR,
        metrics: [
          {
            label: 'Total',
            value: stats?.total ?? 0,
            filter: { vehicleStatus: null },
          },
          {
            label: 'Assigned',
            value: stats?.byStatus?.assigned ?? 0,
            filter: { vehicleStatus: 'ASSIGNED' },
          },
          {
            label: 'At Office',
            value: stats?.byStatus?.atOffice ?? 0,
            filter: { vehicleStatus: 'AT_OFFICE' },
          },
          {
            label: 'Available',
            value: stats?.byStatus?.available ?? 0,
            filter: { vehicleStatus: 'AVAILABLE' },
          },
          {
            label: 'Pending Handover',
            icon: ICONS.ACTIONS.SEND,
            value: stats?.handover?.initiated ?? 0,
            filter: { vehicleStatus: 'INITIATED' },
          },
        ],
      },
      {
        id: 'validity-status',
        title: 'Validity',
        icon: ICONS.COMMON.FILE,
        metrics: [
          {
            label: 'PUC Expiring Soon',
            value: stats?.pucStatus?.expiringSoon ?? 0,
            filter: { vehiclePUCStatus: 'expiring soon' },
          },
          {
            label: 'PUC Expired',
            value: stats?.pucStatus?.expired ?? 0,
            filter: { vehiclePUCStatus: 'expired' },
          },
          {
            label: 'Insurance Expiring Soon',
            value: stats?.insuranceStatus?.expiringSoon ?? 0,
            filter: { vehicleInsuranceStatus: 'expiring soon' },
          },
          {
            label: 'Insurance Expired',
            value: stats?.insuranceStatus?.expired ?? 0,
            filter: { vehicleInsuranceStatus: 'expired' },
          },
        ],
      },
      {
        id: 'service-status',
        title: 'Service Status',
        icon: ICONS.SETTINGS.WRENCH,
        metrics: [
          {
            label: 'Service Due Soon',
            value: stats?.serviceDueStatus?.dueSoon ?? 0,
            filter: { vehicleServiceDueStatus: 'due soon' },
          },
          {
            label: 'Service Overdue',
            icon: ICONS.STATUS.EXPIRED,
            value: stats?.serviceDueStatus?.overdue ?? 0,
            filter: { vehicleServiceDueStatus: 'overdue' },
          },
        ],
      },
    ];

    return applyGroupMetricValueLoading(groups, loading);
  }

  protected handleVehicleTableActionClick(
    event: ITableActionClickEvent<IVehicleGetBaseResponseDto>,
    isBulk: boolean
  ): void {
    const { actionType, selectedRows } = event;
    const [selectedFirstRow] = selectedRows;

    if (actionType === EButtonActionType.VIEW) {
      this.showVehicleDetailsDrawer(selectedFirstRow);
      return;
    }

    if (actionType === EButtonActionType.EDIT) {
      this.navigateToEditVehicle(selectedFirstRow.id);
      return;
    }

    if (actionType === EButtonActionType.EVENT_HISTORY) {
      this.navigateToEventHistory(selectedFirstRow.id);
      return;
    }

    if (actionType === EButtonActionType.SERVICE_INFO) {
      this.navigateToServiceInfo(selectedFirstRow.id);
      return;
    }

    if (actionType === EButtonActionType.FUEL_REPORT) {
      this.navigateToFuelReport(selectedFirstRow.id);
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const dynamicComponentInputs: any = {
      selectedRecord: selectedRows,
      onSuccess: () => {
        this.loadVehicleList();
        this.loadVehicleScopeCounts();
      },
    };

    if (
      actionType === EButtonActionType.HANDOVER_RESPOND ||
      actionType === EButtonActionType.UNLINK ||
      actionType === EButtonActionType.LINK
    ) {
      dynamicComponentInputs.dialogActionType = actionType;
    }

    if (
      actionType === EButtonActionType.LINK ||
      actionType === EButtonActionType.UNLINK
    ) {
      dynamicComponentInputs.sourceComponent = 'vehicle';
    }

    // Hand Over, Take Back: a dropdown of the group's options.
    const actionGroup = VEHICLE_ACTION_GROUPS[actionType];
    if (actionGroup) {
      dynamicComponentInputs.fieldLabel = actionGroup.fieldLabel;
      dynamicComponentInputs.actionOptions = buildVehicleGroupActionOptions(
        actionGroup,
        selectedFirstRow,
        this.authService.getCurrentUser()?.userId,
        permission => this.appPermissionService.hasPermission(permission)
      );
    }

    if (actionType === EButtonActionType.HANDOVER_RESPOND) {
      dynamicComponentInputs.responseOptions =
        buildVehicleRequestResponseOptions(
          selectedFirstRow,
          this.authService.getCurrentUser()?.userId,
          permission => this.appPermissionService.hasPermission(permission)
        );
    }

    const recordDetail = this.prepareVehicleRecordDetail(
      selectedFirstRow,
      actionType
    );

    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      getVehicleActionDialogConfig(actionType, selectedFirstRow),
      recordDetail,
      isBulk,
      !isBulk,
      dynamicComponentInputs
    );
  }

  private prepareVehicleRecordDetail(
    selectedRow: IVehicleGetBaseResponseDto,
    actionType: EButtonActionType
  ): IDataViewDetailsWithEntity {
    const entryData: IDataViewDetails['entryData'] = [
      {
        label: 'Mileage',
        value: `${selectedRow.mileage} ${APP_CONFIG.VEHICLE_CONFIG.MILEAGE_UNIT}`,
      },
      {
        label: 'Fuel Type',
        value: getMappedValueFromArrayOfObjects(
          this.appConfigurationService.vehicleFuelTypes(),
          selectedRow.fuelType
        ),
      },
      {
        label: 'Petro Card',
        value:
          selectedRow.associatedCard?.cardName &&
          selectedRow.associatedCard?.cardNumber
            ? `${selectedRow.associatedCard?.cardName} (${selectedRow.associatedCard?.cardNumber})`
            : 'N/A',
      },
    ];

    // Answering a request: show what the other side attached.
    if (actionType === EButtonActionType.HANDOVER_RESPOND) {
      const eventFileKeys = this.getLatestEventFileKeys(selectedRow);
      if (eventFileKeys.length > 0) {
        entryData.push({
          label: isVehicleReturnPending(selectedRow)
            ? 'Return attachments'
            : 'Handover attachments',
          value: eventFileKeys,
          type: EDataType.ATTACHMENTS,
        });
      }
    }

    return {
      details: [
        {
          status: {
            approvalStatus: selectedRow.status,
          },
          entryData,
        },
      ],
      entity: {
        name: selectedRow.registrationNo,
        subtitle: `${selectedRow.brand} ${selectedRow.model}`,
      },
    };
  }

  private getLatestEventFileKeys(row: IVehicleGetBaseResponseDto): string[] {
    const files = row.latestEvent?.vehicleFiles;
    if (!files?.length) {
      return [];
    }
    return files
      .map(f => f.fileKey)
      .filter((k): k is string => typeof k === 'string' && k.length > 0);
  }

  protected getLatestEventFileKeysForRow(row: unknown): string[] {
    const r = row as IVehicle & {
      originalRawData?: IVehicleGetBaseResponseDto;
    };
    if (r?.originalRawData) {
      return this.getLatestEventFileKeys(r.originalRawData);
    }
    return this.getLatestEventFileKeys(row as IVehicleGetBaseResponseDto);
  }

  protected openLatestEventAttachmentsGallery(
    event: Event,
    row: unknown
  ): void {
    event.stopPropagation();
    const keys = this.getLatestEventFileKeysForRow(row);
    if (keys.length === 0) {
      return;
    }
    const media: IGalleryInputData[] = keys.map(key => ({
      mediaKey: key,
      actualMediaUrl: '',
    }));
    this.galleryService.show(media);
  }

  private showVehicleDetailsDrawer(rowData: IVehicleGetBaseResponseDto): void {
    this.logger.logUserAction('Opening vehicle details drawer', rowData);

    this.drawerService.showDrawer(GetVehicleDetailComponent, {
      header: `Vehicle Details`,
      subtitle: `Detailed view of vehicle`,
      componentData: {
        vehicle: rowData,
      },
    });
  }

  private navigateToEditVehicle(vehicleId: string): void {
    try {
      const routeSegments = [
        ROUTE_BASE_PATHS.TRANSPORT,
        ROUTE_BASE_PATHS.VEHICLE,
        ROUTES.VEHICLE.EDIT,
        vehicleId,
      ];

      void this.routerNavigationService.navigateToRoute(routeSegments);
    } catch (error) {
      this.logger.logUserAction(
        'Navigation error while editing vehicle',
        error
      );
    }
  }

  private navigateToEventHistory(vehicleId: string): void {
    try {
      const routeSegments = [
        ROUTE_BASE_PATHS.TRANSPORT,
        ROUTE_BASE_PATHS.VEHICLE,
        ROUTES.VEHICLE.EVENT_HISTORY,
      ];

      void this.routerNavigationService.navigateWithState(routeSegments, {
        vehicleId,
      });
    } catch (error) {
      this.logger.logUserAction(
        'Navigation error while viewing event history',
        error
      );
    }
  }

  /** Opens the fuel ledger on its Vehicle Wise tab, filtered to this vehicle. */
  private navigateToFuelReport(vehicleId: string): void {
    void this.routerNavigationService.navigateWithQueryParams(
      [ROUTE_BASE_PATHS.TRANSPORT, ROUTE_BASE_PATHS.FUEL, ROUTES.FUEL.LEDGER],
      {
        tab: FUEL_LEDGER_VEHICLE_TAB_INDEX,
        vehicleName: vehicleId,
      }
    );
  }

  private navigateToServiceInfo(vehicleId: string): void {
    try {
      const routeSegments = [
        ROUTE_BASE_PATHS.TRANSPORT,
        ROUTE_BASE_PATHS.VEHICLE_SERVICE,
        ROUTES.VEHICLE_SERVICE.LIST,
      ];

      void this.routerNavigationService.navigateWithState(routeSegments, {
        vehicleId,
      });
    } catch (error) {
      this.logger.logUserAction(
        'Navigation error while viewing service info',
        error
      );
    }
  }

  protected onHeaderButtonClick(actionName: string): void {
    let navigationRoute: string[] = [];
    if (actionName === 'addVehicle') {
      navigationRoute = [
        ROUTE_BASE_PATHS.TRANSPORT,
        ROUTE_BASE_PATHS.VEHICLE,
        ROUTES.VEHICLE.ADD,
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
    return {
      title: 'Vehicle Management',
      subtitle: 'Manage vehicle records',
      showHeaderButton: true,
      headerButtonConfig: [
        {
          ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_1,
          label: 'Add Vehicle',
          showInEmptyState: true,
          actionName: 'addVehicle',
          permission: [APP_PERMISSION.VEHICLE.ADD],
        },
      ],
    };
  }
}
