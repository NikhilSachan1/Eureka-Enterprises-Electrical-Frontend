import { NgTemplateOutlet } from '@angular/common';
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
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AppPermissionService, LoggerService } from '@core/services';
import {
  ASSET_ACTION_CONFIG_MAP,
  buildAssetHolderSummary,
  buildAssetRequestResponseOptions,
  ASSET_ACTION_GROUPS,
  buildAssetGroupActionOptions,
  createAssetTableEnhancedConfig,
  getAssetActionDialogConfig,
  getAssetQrDialogActionConfig,
  isReturnPending,
  SEARCH_FILTER_ASSET_FORM_CONFIG,
} from '@features/asset-management/config';
import { AuthService } from '@features/auth-management/services/auth.service';
import { AssetService } from '@features/asset-management/services/asset.service';
import {
  IAssetGetBaseResponseDto,
  IAssetGetFormDto,
  IAssetGetResponseDto,
  IAssetGetStatsResponseDto,
} from '@features/asset-management/types/asset.dto';
import { IAsset } from '@features/asset-management/types/asset.interface';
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
import {
  EButtonActionType,
  EDataType,
  ETabMode,
  IDataViewDetails,
  IDataViewDetailsWithEntity,
  IEnhancedTable,
  IGalleryInputData,
  IMetricGroup,
  IPageHeaderConfig,
  ITabChange,
  ITabItem,
  ETableActionTypeValue,
  ITableActionClickEvent,
  ITableSearchFilterFormConfig,
} from '@shared/types';
import { TableLazyLoadEvent } from 'primeng/table';
import { finalize, forkJoin, map } from 'rxjs';
import { GetAssetDetailComponent } from '../get-asset-detail/get-asset-detail.component';
import { ICONS, ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { MetricsCardComponent } from '@shared/components/metrics-card/metrics-card.component';
import { NavTabsComponent } from '@shared/components/nav-tabs/nav-tabs.component';
import { SearchFilterComponent } from '@shared/components/search-filter/search-filter.component';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import {
  applyGroupMetricValueLoading,
  getMappedValueFromArrayOfObjects,
  canRespondToReturns,
  canSeeHandoverScopeTabs,
} from '@shared/utility';
import { COMMON_PAGE_HEADER_ACTIONS } from '@shared/config/common-page-header-actions.config';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import {
  EAssetScope,
  EAssetStatus,
} from '@features/asset-management/types/asset.enum';

@Component({
  selector: 'app-get-asset',
  imports: [
    NgTemplateOutlet,
    PageHeaderComponent,
    MetricsCardComponent,
    NavTabsComponent,
    SearchFilterComponent,
    DataTableComponent,
  ],
  templateUrl: './get-asset.component.html',
  styleUrl: './get-asset.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetAssetComponent implements OnInit {
  protected readonly ICONS = ICONS;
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

  private readonly logger = inject(LoggerService);
  private readonly routerNavigationService = inject(RouterNavigationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dataTableService = inject(TableService);
  private readonly assetService = inject(AssetService);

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

  protected readonly assetTabMode = ETabMode.CONTENT;
  private readonly assetScopeCounts = signal<
    Partial<Record<EAssetScope, number>>
  >({});
  protected readonly assetScopeTabs = computed<ITabItem[]>(() => {
    const counts = this.assetScopeCounts();
    const showTabs = this.canSeeScopeTabs();

    return [
      {
        route: EAssetScope.MY,
        label: 'My Assets',
        icon: ICONS.COMMON.USER,
        tooltip: 'Assets assigned to you',
        badge: counts[EAssetScope.MY],
        visible: showTabs,
      },
      {
        route: EAssetScope.ALL,
        label: 'All Assets',
        icon: ICONS.COMMON.USERS,
        tooltip: 'Every asset record',
        badge: counts[EAssetScope.ALL],
        visible: showTabs,
      },
      {
        route: EAssetScope.PENDING,
        label: 'Your Pending',
        icon: ICONS.ACTIONS.SEND,
        tooltip: 'Handovers and returns waiting for you',
        badge: counts[EAssetScope.PENDING],
        visible: showTabs,
      },
    ];
  });

  protected readonly showAssetScopeTabs = computed(() =>
    this.assetScopeTabs().some(tab => tab.visible !== false)
  );

  /** Active tab. Filter values stay; the list reloads for the new scope. */
  protected readonly assetScope = signal<EAssetScope>(EAssetScope.ALL);

  /** On My Assets every record is assigned to the logged-in user, so these add nothing. */
  private readonly myAssetsHiddenFilterFields = new Set([
    'assetAssignee',
    'assetStatus',
  ]);

  private readonly pendingAssetsHiddenFilterFields = new Set(['assetStatus']);

  protected readonly assetFilterVisibleFields = computed(() => {
    const hiddenFields =
      this.assetScope() === EAssetScope.MY
        ? this.myAssetsHiddenFilterFields
        : this.assetScope() === EAssetScope.PENDING
          ? this.pendingAssetsHiddenFilterFields
          : null;

    if (!hiddenFields) {
      return undefined;
    }

    return Object.keys(SEARCH_FILTER_ASSET_FORM_CONFIG.fields).filter(
      fieldName => !hiddenFields.has(fieldName)
    );
  });

  protected table!: IEnhancedTable;

  protected tableFilterData!: TableLazyLoadEvent;
  protected searchFilterConfig!: ITableSearchFilterFormConfig;
  private readonly assetStats = signal<IAssetGetStatsResponseDto | null>(null);

  protected pageHeaderConfig = computed(() => this.getPageHeaderConfig());
  protected metricGroups = computed(() => this.getMetricGroups());

  protected onAssetScopeTabChanged(change: ITabChange): void {
    const scope = Object.values(EAssetScope).includes(
      change.tab.route as EAssetScope
    )
      ? (change.tab.route as EAssetScope)
      : EAssetScope.ALL;

    if (scope === this.assetScope()) {
      return;
    }

    this.assetScope.set(scope);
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
    this.loadAssetList();
  }

  ngOnInit(): void {
    const loggedInUserId = this.authService.getCurrentUser()?.userId;
    this.table = this.dataTableService.createTable(
      createAssetTableEnhancedConfig(loggedInUserId, permission =>
        this.appPermissionService.hasPermission(permission)
      )
    );
    this.searchFilterConfig = SEARCH_FILTER_ASSET_FORM_CONFIG;
    this.loadAssetScopeCounts();
  }

  /** Office staff who may answer a return to office. Returns wait on them, so they get a pending tab too. */
  private canRespondToReturns(): boolean {
    return canRespondToReturns('asset', permission =>
      this.appPermissionService.hasPermission(permission)
    );
  }

  /**
   * Pending means waiting on this user: handovers sent to them and, for office staff who may answer
   * returns, returns to office started by someone else.
   */
  private applyPendingForUser(
    params: IAssetGetFormDto,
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
    return canSeeHandoverScopeTabs('asset', permission =>
      this.appPermissionService.hasPermission(permission)
    );
  }

  private loadAssetScopeCounts(): void {
    if (!this.canSeeScopeTabs()) {
      return;
    }
    const scopes = [EAssetScope.MY, EAssetScope.ALL, EAssetScope.PENDING];

    forkJoin(
      scopes.map(scope =>
        this.assetService.getAssetList(this.buildScopeCountParams(scope)).pipe(
          map(response => ({
            scope,
            totalRecords: response.totalRecords,
          }))
        )
      )
    )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(results => {
        const counts: Partial<Record<EAssetScope, number>> = {};
        for (const result of results) {
          counts[result.scope] = result.totalRecords;
        }
        this.assetScopeCounts.set(counts);
      });
  }

  private buildScopeCountParams(scope: EAssetScope): IAssetGetFormDto {
    const loggedInUserId = this.authService.getCurrentUser()?.userId;
    const params: IAssetGetFormDto = { page: 1, pageSize: 1 };

    if (scope === EAssetScope.MY && loggedInUserId) {
      params.assetAssignee = loggedInUserId;
    }

    if (scope === EAssetScope.PENDING) {
      params.assetStatus = 'INITIATED';
      this.applyPendingForUser(params, loggedInUserId);
    }

    return params;
  }

  private loadAssetList(): void {
    this.table.setLoading(true);
    const paramData = this.prepareParamData();

    this.assetService
      .getAssetList(paramData)
      .pipe(
        finalize(() => this.table.setLoading(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IAssetGetResponseDto) => {
          const { records, stats, totalRecords } = response;

          this.appConfigurationService.runAfterTouchedConfiguration(
            () => this.mapTableData(records),
            mappedData => this.table.setData(mappedData)
          );
          this.table.updateTableConfig({ totalRecords });
          this.assetStats.set(stats);
          this.logger.logUserAction('Asset records loaded successfully');
        },
        error: error => {
          this.table.setLoadError();
          this.assetStats.set(null);
          this.logger.logUserAction('Failed to load asset records', error);
        },
      });
  }

  private prepareParamData(): IAssetGetFormDto {
    const params =
      this.tableServerSideFilterAndSortService.buildQueryParams<IAssetGetFormDto>(
        this.tableFilterData,
        this.table.getHeaders()
      );

    const loggedInUserId = this.authService.getCurrentUser()?.userId;
    if (this.assetScope() === EAssetScope.MY && loggedInUserId) {
      params.assetAssignee = loggedInUserId;
    }

    if (this.assetScope() === EAssetScope.PENDING) {
      params.assetStatus = 'INITIATED';
    }

    // Only the pending tab narrows to the user. On the other tabs an INITIATED status filter
    // shows every pending request.
    if (this.assetScope() === EAssetScope.PENDING) {
      this.applyPendingForUser(params, loggedInUserId);
    }

    return params;
  }

  private mapTableData(response: IAssetGetBaseResponseDto[]): IAsset[] {
    return response.map((record: IAssetGetBaseResponseDto) => {
      const latestEvent = record.latestEvent
        ? {
            ...record.latestEvent,
            eventTypeCode: record.latestEvent.eventType,
            eventType: this.allowedLatestEventTypes.has(
              record.latestEvent.eventType
            )
              ? getMappedValueFromArrayOfObjects(
                  this.appConfigurationService.assetEventStatuses(),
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
        assetId: record.assetId,
        name: record.name,
        serialNumber: record.serialNumber ?? '-',
        category: getMappedValueFromArrayOfObjects(
          this.appConfigurationService.assetCategories(),
          record.category
        ),
        assetAssigneeName: record.assignedToUser
          ? `${record.assignedToUser.firstName} ${record.assignedToUser.lastName}`
          : null,
        assetAssigneeCode: record.assignedToUser?.employeeId ?? null,
        calibrationFrom: record.calibrationFrom
          ? getMappedValueFromArrayOfObjects(
              this.appConfigurationService.assetCalibrationSources(),
              record.calibrationFrom
            )
          : '-',
        calibrationStatus: getMappedValueFromArrayOfObjects(
          this.appConfigurationService.assetCalibrationStatuses(),
          record.calibrationStatus
        ),
        warrantyStatus: getMappedValueFromArrayOfObjects(
          this.appConfigurationService.assetWarrantyStatuses(),
          record.warrantyStatus
        ),
        status: getMappedValueFromArrayOfObjects(
          this.appConfigurationService.assetStatuses(),
          record.status
        ),
        assetDocuments: record.documentKeys,
        calibrationDocuments: record.calibrationDocumentKeys,
        latestEvent,
        holderSummary: buildAssetHolderSummary(record, name =>
          this.avatarService.getConsistentColor(name)
        ),
        originalRawData: record,
      };
    });
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadAssetList();
  }

  private getMetricGroups(): IMetricGroup[] {
    const stats = this.assetStats();
    const loading = this.table.loading();

    const groups: IMetricGroup[] = [
      // Where the assets are today: with someone, at the office, or not yet confirmed anywhere.
      {
        id: 'overview',
        title: 'Overview',
        icon: ICONS.ASSET.BOX,
        metrics: [
          {
            label: 'Total',
            value: stats?.total ?? 0,
            filter: { assetStatus: null },
          },
          {
            label: 'Assigned',
            value: stats?.byStatus?.assigned ?? 0,
            filter: { assetStatus: EAssetStatus.ASSIGNED },
          },
          {
            label: 'At Office',
            value: stats?.byStatus?.atOffice ?? 0,
            filter: { assetStatus: EAssetStatus.AT_OFFICE },
          },
          {
            label: 'Available',
            value: stats?.byStatus?.available ?? 0,
            filter: { assetStatus: EAssetStatus.AVAILABLE },
          },
          {
            label: 'Pending Handover',
            icon: ICONS.ACTIONS.SEND,
            value: stats?.handover?.initiated ?? 0,
            filter: { assetStatus: 'INITIATED' },
          },
        ],
      },
      // Outside the company for now: they come back.
      {
        id: 'away',
        title: 'Away',
        icon: ICONS.COMMON.EXTERNAL_LINK,
        metrics: [
          {
            label: 'In Repair',
            value: stats?.byStatus?.inRepair ?? 0,
            filter: { assetStatus: EAssetStatus.IN_REPAIR },
          },
          {
            label: 'With External Party',
            value: stats?.byStatus?.withExternalParty ?? 0,
            filter: { assetStatus: EAssetStatus.WITH_EXTERNAL_PARTY },
          },
        ],
      },
      // Out of use.
      {
        id: 'lost-retired',
        title: 'Lost & Retired',
        icon: ICONS.COMMON.EXCLAMATION_TRIANGLE,
        metrics: [
          {
            label: 'Lost',
            value: stats?.byStatus?.lost ?? 0,
            filter: { assetStatus: EAssetStatus.LOST },
          },
          {
            label: 'Retired',
            value: stats?.byStatus?.retired ?? 0,
            filter: { assetStatus: EAssetStatus.RETIRED },
          },
        ],
      },
      {
        id: 'asset-type',
        title: 'Asset Type',
        icon: ICONS.SETTINGS.WRENCH,
        metrics: [
          {
            label: 'Calibrated Assets',
            value: stats?.byAssetType?.calibrated ?? 0,
            filter: { assetType: 'CALIBRATED' },
          },
          {
            label: 'Non Calibrated Assets',
            value: stats?.byAssetType?.nonCalibrated ?? 0,
            filter: { assetType: 'NON_CALIBRATED' },
          },
        ],
      },
      {
        id: 'validity-status',
        title: 'Validity',
        icon: ICONS.COMMON.GAUGE,
        metrics: [
          {
            label: 'Calibration Expiring Soon',
            value: stats?.calibration?.expiringSoon ?? 0,
            filter: { assetCalibrationStatus: 'expiring soon' },
          },
          {
            label: 'Calibration Expired',
            value: stats?.calibration?.expired ?? 0,
            filter: { assetCalibrationStatus: 'expired' },
          },
          {
            label: 'Warranty Expiring Soon',
            value: stats?.warranty?.expiringSoon ?? 0,
            filter: { assetWarrantyStatus: 'expiring soon' },
          },
          {
            label: 'Warranty Expired',
            value: stats?.warranty?.expired ?? 0,
            filter: { assetWarrantyStatus: 'expired' },
          },
        ],
      },
    ];

    return applyGroupMetricValueLoading(groups, loading);
  }

  protected handleAssetTableActionClick(
    event: ITableActionClickEvent<IAssetGetBaseResponseDto>,
    isBulk: boolean
  ): void {
    const { actionType, selectedRows } = event;
    const [selectedFirstRow] = selectedRows;

    if (actionType === EButtonActionType.VIEW) {
      this.showAssetDetailsDrawer(selectedFirstRow);
      return;
    }

    if (actionType === EButtonActionType.EDIT) {
      this.navigateToEditAsset(selectedFirstRow.id);
      return;
    }

    if (actionType === EButtonActionType.EVENT_HISTORY) {
      this.navigateToEventHistory(selectedFirstRow.id);
      return;
    }

    if (actionType === EButtonActionType.QR_CODE) {
      this.confirmationDialogService.showConfirmationDialog(
        actionType,
        getAssetQrDialogActionConfig(isBulk, selectedRows.length),
        null,
        isBulk,
        false,
        { selectedRecord: selectedRows, printOnAccept: isBulk }
      );
      return;
    }

    if (actionType === EButtonActionType.DOWNLOAD) {
      this.openExportAssetDialog(selectedRows, isBulk);
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const dynamicComponentInputs: any = {
      selectedRecord: selectedRows,
      onSuccess: () => {
        this.loadAssetList();
        this.loadAssetScopeCounts();
      },
    };

    // Hand Over, Take Back, Change Status: a dropdown of the group's options.
    const actionGroup = ASSET_ACTION_GROUPS[actionType];
    if (actionGroup) {
      dynamicComponentInputs.fieldLabel = actionGroup.fieldLabel;
      dynamicComponentInputs.actionOptions = buildAssetGroupActionOptions(
        actionGroup,
        selectedFirstRow,
        this.authService.getCurrentUser()?.userId,
        permission => this.appPermissionService.hasPermission(permission)
      );
    }

    if (actionType === EButtonActionType.HANDOVER_RESPOND) {
      dynamicComponentInputs.dialogActionType = actionType;
      dynamicComponentInputs.responseOptions = buildAssetRequestResponseOptions(
        selectedFirstRow,
        this.authService.getCurrentUser()?.userId,
        permission => this.appPermissionService.hasPermission(permission)
      );
    }

    const recordDetail = this.prepareAssetRecordDetail(
      selectedFirstRow,
      actionType
    );

    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      getAssetActionDialogConfig(actionType, selectedFirstRow),
      recordDetail,
      isBulk,
      !isBulk,
      dynamicComponentInputs
    );
  }

  private prepareAssetRecordDetail(
    selectedRow: IAssetGetBaseResponseDto,
    actionType: EButtonActionType
  ): IDataViewDetailsWithEntity {
    const entryData: IDataViewDetails['entryData'] = [
      {
        label: 'Model',
        value: selectedRow.model,
      },
      {
        label: 'Serial Number',
        value: selectedRow.serialNumber,
      },
      {
        label: 'Category',
        value: getMappedValueFromArrayOfObjects(
          this.appConfigurationService.assetCategories(),
          selectedRow.category
        ),
      },
    ];

    // Answering a request: show what the other side attached.
    if (actionType === EButtonActionType.HANDOVER_RESPOND) {
      const eventFileKeys = this.getLatestEventFileKeys(selectedRow);
      if (eventFileKeys.length > 0) {
        entryData.push({
          label: isReturnPending(selectedRow)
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
        name: selectedRow.name,
        subtitle: selectedRow.assetId,
      },
    };
  }

  private getLatestEventFileKeys(row: IAssetGetBaseResponseDto): string[] {
    const files = row.latestEvent?.assetFiles;
    if (!files?.length) {
      return [];
    }
    return files
      .map(f => f.fileKey)
      .filter((k): k is string => typeof k === 'string' && k.length > 0);
  }

  protected getLatestEventFileKeysForRow(row: unknown): string[] {
    const r = row as IAsset & { originalRawData?: IAssetGetBaseResponseDto };
    if (r?.originalRawData) {
      return this.getLatestEventFileKeys(r.originalRawData);
    }
    return this.getLatestEventFileKeys(row as IAssetGetBaseResponseDto);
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

  private showAssetDetailsDrawer(rowData: IAssetGetBaseResponseDto): void {
    this.logger.logUserAction('Opening asset details drawer', rowData);

    this.drawerService.showDrawer(GetAssetDetailComponent, {
      header: `Asset Details`,
      subtitle: `Detailed view of asset`,
      componentData: {
        asset: rowData,
      },
    });
  }

  private navigateToEditAsset(assetId: string): void {
    try {
      const routeSegments = [
        ROUTE_BASE_PATHS.ASSET,
        ROUTES.ASSET.EDIT,
        assetId,
      ];

      void this.routerNavigationService.navigateToRoute(routeSegments);
    } catch (error) {
      this.logger.logUserAction('Navigation error while editing asset', error);
    }
  }

  private navigateToEventHistory(assetId: string): void {
    try {
      const routeSegments = [
        ROUTE_BASE_PATHS.ASSET,
        ROUTES.ASSET.EVENT_HISTORY,
      ];

      void this.routerNavigationService.navigateWithState(routeSegments, {
        assetId,
      });
    } catch (error) {
      this.logger.logUserAction(
        'Navigation error while viewing event history',
        error
      );
    }
  }

  private openExportAssetDialog(
    selectedRows: IAssetGetBaseResponseDto[],
    isBulk: boolean
  ): void {
    const [selectedFirstRow] = selectedRows;

    this.confirmationDialogService.showConfirmationDialog(
      EButtonActionType.DOWNLOAD,
      ASSET_ACTION_CONFIG_MAP[EButtonActionType.DOWNLOAD],
      isBulk
        ? null
        : this.prepareAssetRecordDetail(
            selectedFirstRow,
            EButtonActionType.DOWNLOAD
          ),
      isBulk,
      !isBulk,
      {
        selectedRecord: selectedRows,
      }
    );
  }

  protected onHeaderButtonClick(actionName: string): void {
    let navigationRoute: string[] = [];
    if (actionName === 'addAsset') {
      navigationRoute = [ROUTE_BASE_PATHS.ASSET, ROUTES.ASSET.ADD];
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
      title: 'Asset Management',
      subtitle: 'Manage asset records',
      showHeaderButton: true,
      headerButtonConfig: [
        {
          ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_1,
          label: 'Add Asset',
          showInEmptyState: true,
          actionName: 'addAsset',
          permission: [APP_PERMISSION.ASSET.ADD],
        },
      ],
    };
  }
}
