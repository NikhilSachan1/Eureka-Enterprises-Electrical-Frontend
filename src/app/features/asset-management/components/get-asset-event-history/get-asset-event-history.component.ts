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
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { APP_CONFIG } from '@core/config';
import { LoggerService } from '@core/services';
import {
  ASSET_EVENT_HISTORY_TABLE_ENHANCED_CONFIG,
  ASSET_RETURN_EVENT_LABELS,
  buildAssetOffsiteDetails,
  getAssetEventLabel,
  SEARCH_FILTER_ASSET_EVENT_HISTORY_FORM_CONFIG,
} from '@features/asset-management/config';
import { AssetService } from '@features/asset-management/services/asset.service';
import {
  IAssetEventHistoryGetBaseResponseDto,
  IAssetEventHistoryGetFormDto,
  IAssetEventHistoryGetResponseDto,
  IAssetEventHistoryGetStatsResponseDto,
} from '@features/asset-management/types/asset.dto';
import { IAssetEventHistory } from '@features/asset-management/types/asset.interface';
import {
  AppConfigurationService,
  RouterNavigationService,
  TableServerSideParamsBuilderService,
  TableService,
} from '@shared/services';
import {
  ETableActionTypeValue,
  IEnhancedTable,
  IEnhancedTableConfig,
  IMetricGroup,
  IPageHeaderConfig,
  ITableSearchFilterFormConfig,
} from '@shared/types';
import { ICONS } from '@shared/constants';
import { TableLazyLoadEvent } from 'primeng/table';
import { finalize } from 'rxjs';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { MetricsCardComponent } from '@shared/components/metrics-card/metrics-card.component';
import { SearchFilterComponent } from '@shared/components/search-filter/search-filter.component';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { EmptyMessagesComponent } from '@shared/components/empty-messages/empty-messages.component';
import { ReadMoreComponent } from '@shared/components/read-more/read-more.component';
import {
  applyGroupMetricValueLoading,
  getMappedValueFromArrayOfObjects,
} from '@shared/utility';

@Component({
  selector: 'app-get-asset-event-history',
  imports: [
    PageHeaderComponent,
    MetricsCardComponent,
    SearchFilterComponent,
    DataTableComponent,
    EmptyMessagesComponent,
    ReadMoreComponent,
    CurrencyPipe,
  ],
  templateUrl: './get-asset-event-history.component.html',
  styleUrl: './get-asset-event-history.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetAssetEventHistoryComponent implements OnInit {
  protected readonly ICONS = ICONS;
  protected readonly LOSS_EVENT_TYPES = ETableActionTypeValue;
  protected readonly APP_CONFIG = APP_CONFIG;
  private readonly logger = inject(LoggerService);
  private readonly financialYearService = inject(FinancialYearService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dataTableService = inject(TableService);
  private readonly assetService = inject(AssetService);
  private readonly tableServerSideFilterAndSortService = inject(
    TableServerSideParamsBuilderService
  );
  private readonly appConfigurationService = inject(AppConfigurationService);
  private readonly routerNavigationService = inject(RouterNavigationService);

  protected table!: IEnhancedTable;
  protected tableFilterData!: TableLazyLoadEvent;
  protected searchFilterConfig!: ITableSearchFilterFormConfig;
  private readonly assetEventHistoryStats =
    signal<IAssetEventHistoryGetStatsResponseDto | null>(null);
  private readonly assetId = signal<string>('');
  protected readonly hasAssetSelected = computed(() => !!this.assetId());
  protected pageHeaderConfig = computed(() => this.getPageHeaderConfig());
  protected metricGroups = computed(() => this.getMetricGroups());
  protected prefillValues = signal<Record<string, unknown> | undefined>(
    undefined
  );

  ngOnInit(): void {
    const assetIdFromState =
      this.routerNavigationService.getRouterStateData<string>('assetId');

    if (assetIdFromState) {
      this.assetId.set(assetIdFromState);
      this.prefillValues.set({ assetName: assetIdFromState });
    }

    this.table = this.dataTableService.createTable(
      ASSET_EVENT_HISTORY_TABLE_ENHANCED_CONFIG as IEnhancedTableConfig
    );
    this.searchFilterConfig = SEARCH_FILTER_ASSET_EVENT_HISTORY_FORM_CONFIG;
  }

  private loadAssetList(): void {
    if (!this.assetId()) {
      return;
    }

    this.table.setLoading(true);
    const paramData = this.prepareParamData();

    this.assetService
      .getAssetEventHistory(paramData, this.assetId())
      .pipe(
        finalize(() => this.table.setLoading(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IAssetEventHistoryGetResponseDto) => {
          const { records, stats, totalRecords } = response;

          this.appConfigurationService.runAfterTouchedConfiguration(
            () => this.mapTableData(records),
            mappedData => this.table.setData(mappedData)
          );
          this.table.updateTableConfig({ totalRecords });
          this.assetEventHistoryStats.set(stats);
          this.logger.logUserAction(
            'Asset event history records loaded successfully'
          );
        },
        error: error => {
          this.table.setLoadError();
          this.assetEventHistoryStats.set(null);
          this.logger.logUserAction(
            'Failed to load asset event history records',
            error
          );
        },
      });
  }

  private prepareParamData(): IAssetEventHistoryGetFormDto {
    const params =
      this.tableServerSideFilterAndSortService.buildQueryParams<IAssetEventHistoryGetFormDto>(
        this.tableFilterData,
        this.table.getHeaders()
      );

    return {
      ...params,
      assetEventDate: clampDateRangeToFinancialYear(
        params.assetEventDate,
        this.financialYearService.selectedFinancialYearRange()
      ),
    };
  }

  private mapTableData(
    response: IAssetEventHistoryGetBaseResponseDto[]
  ): IAssetEventHistory[] {
    return response.map((record: IAssetEventHistoryGetBaseResponseDto) => {
      const fromUser = record.fromUserDetails;
      const toUser = record.toUserDetails;
      const createdBy = record.createdByUser;
      const fromUserName = fromUser
        ? `${fromUser.firstName} ${fromUser.lastName}`
        : null;
      const newHolder = this.resolveNewHolder(
        record.eventType,
        toUser ? `${toUser.firstName} ${toUser.lastName}` : null,
        toUser?.employeeId ?? null,
        fromUserName,
        fromUser?.employeeId ?? null,
        record.metadata
      );

      return {
        eventDate: record.createdAt,
        eventType: getAssetEventLabel(
          record.eventType,
          getMappedValueFromArrayOfObjects(
            this.appConfigurationService.assetEventStatuses(),
            record.eventType
          )
        ),
        // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing -- blank text shows as "-" too
        remarks: record.metadata?.reason?.trim() || '-',
        eventTypeCode: record.eventType,
        lossDetails: record.metadata
          ? {
              reason: record.metadata.reason,
              recoveryAmount: this.toPositiveAmount(
                record.metadata.recoveryAmount
              ),
              refundedAmount: this.toPositiveAmount(
                record.metadata.refundedAmount
              ),
            }
          : null,
        offsiteDetails: buildAssetOffsiteDetails(
          record.eventType,
          record.metadata,
          state =>
            getMappedValueFromArrayOfObjects(
              this.appConfigurationService.states(),
              state
            )
        ),
        createdAt: record.createdAt,
        documentKeys: record.documentKeys,
        fromUserName,
        fromUserCode: fromUser?.employeeId ?? null,
        toUserName: newHolder.name,
        toUserCode: newHolder.code,
        createdByName: `${createdBy.firstName} ${createdBy.lastName}`,
        createdByCode: createdBy.employeeId,
      };
    });
  }

  /**
   * A return has no target user, so the backend leaves `toUser` empty and `fromUser` is always the
   * holder. Mirrors handover: initiated / accepted go to the office, rejected / cancelled stay with
   * the holder. A deallocated asset also goes back to the office.
   * Repair and external handover go to someone outside the portal, named in the metadata; coming
   * back returns the asset to its holder, or to the office when nobody holds it.
   */
  private resolveNewHolder(
    eventType: string,
    toUserName: string | null,
    toUserCode: string | null,
    holderName: string | null,
    holderCode: string | null,
    metadata: IAssetEventHistoryGetBaseResponseDto['metadata']
  ): { name: string | null; code: string | null } {
    switch (eventType) {
      case ETableActionTypeValue.RETURN_INITIATED:
      case ETableActionTypeValue.RETURN_ACCEPTED:
      case ETableActionTypeValue.DEALLOCATED:
      case ETableActionTypeValue.MARKED_AT_OFFICE:
        return { name: 'Office', code: null };
      case ETableActionTypeValue.RETURN_REJECTED:
      case ETableActionTypeValue.RETURN_CANCELLED:
        return { name: holderName, code: holderCode };
      case ETableActionTypeValue.SENT_FOR_REPAIR:
        return {
          name: metadata?.repairCompany ?? null,
          code: metadata?.city ?? null,
        };
      case ETableActionTypeValue.EXTERNAL_HANDOVER:
        return {
          name: metadata?.recipientName ?? null,
          code: metadata?.companyName ?? null,
        };
      case ETableActionTypeValue.REPAIR_RETURNED:
      case ETableActionTypeValue.EXTERNAL_RETURNED:
        return holderName
          ? { name: holderName, code: holderCode }
          : { name: 'Office', code: null };
      default:
        return { name: toUserName, code: toUserCode };
    }
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadAssetList();
  }

  protected onFilterSubmit(filterData: Record<string, unknown>): void {
    const selectedAssetId = filterData['assetName'] as string | undefined;

    if (selectedAssetId) {
      this.assetId.set(selectedAssetId);
    } else {
      this.assetId.set('');
      this.assetEventHistoryStats.set(null);
      this.table.setData([]);
    }
  }

  protected onFilterReset(): void {
    this.assetId.set('');
    this.assetEventHistoryStats.set(null);
    this.table.setData([]);
  }

  /** Event metadata stores amounts as strings, with "0" when nothing was charged. */
  private toPositiveAmount(
    value: string | number | null | undefined
  ): number | null {
    const amount = Number(value);
    return Number.isFinite(amount) && amount > 0 ? amount : null;
  }

  private getMetricGroups(): IMetricGroup[] {
    const stats = this.assetEventHistoryStats();
    const loading = this.table.loading();

    const groups: IMetricGroup[] = [
      {
        id: 'status',
        title: 'Status Events',
        icon: ICONS.ASSET.BOX,
        metrics: [
          {
            label: 'Available',
            value: stats?.byEventType?.AVAILABLE ?? 0,
            filter: { assetEventTypes: 'AVAILABLE' },
          },
          {
            label: 'Assigned',
            value: stats?.byEventType?.ASSIGNED ?? 0,
            filter: { assetEventTypes: 'ASSIGNED' },
          },
          {
            label: 'Lost',
            value: stats?.byEventType?.LOST ?? 0,
            filter: { assetEventTypes: 'LOST' },
          },
          {
            label: 'Recovered',
            value: stats?.byEventType?.RECOVERED ?? 0,
            filter: { assetEventTypes: 'RECOVERED' },
          },
          {
            label: 'Retired',
            value: stats?.byEventType?.RETIRED ?? 0,
            filter: { assetEventTypes: 'RETIRED' },
          },
        ],
      },
      {
        id: 'handover',
        title: 'Handover Events',
        icon: ICONS.COMMON.SYNC,
        metrics: [
          {
            label: 'Handover Initiated',
            value: stats?.byEventType?.HANDOVER_INITIATED ?? 0,
            filter: { assetEventTypes: 'HANDOVER_INITIATED' },
          },
          {
            label: 'Handover Accepted',
            value: stats?.byEventType?.HANDOVER_ACCEPTED ?? 0,
            filter: { assetEventTypes: 'HANDOVER_ACCEPTED' },
          },
          {
            label: 'Handover Rejected',
            value: stats?.byEventType?.HANDOVER_REJECTED ?? 0,
            filter: { assetEventTypes: 'HANDOVER_REJECTED' },
          },
          {
            label: 'Handover Cancelled',
            value: stats?.byEventType?.HANDOVER_CANCELLED ?? 0,
            filter: { assetEventTypes: 'HANDOVER_CANCELLED' },
          },
          {
            label: 'Deallocated',
            value: stats?.byEventType?.DEALLOCATED ?? 0,
            filter: { assetEventTypes: 'DEALLOCATED' },
          },
        ],
      },
      {
        id: 'return-to-office',
        title: 'Office Return Events',
        icon: ICONS.SITE.BUILDING,
        metrics: [
          {
            label:
              ASSET_RETURN_EVENT_LABELS[
                ETableActionTypeValue.RETURN_INITIATED
              ] ?? '',
            value: stats?.byEventType?.RETURN_INITIATED ?? 0,
            filter: { assetEventTypes: 'RETURN_INITIATED' },
          },
          {
            label:
              ASSET_RETURN_EVENT_LABELS[
                ETableActionTypeValue.RETURN_ACCEPTED
              ] ?? '',
            value: stats?.byEventType?.RETURN_ACCEPTED ?? 0,
            filter: { assetEventTypes: 'RETURN_ACCEPTED' },
          },
          {
            label:
              ASSET_RETURN_EVENT_LABELS[
                ETableActionTypeValue.RETURN_REJECTED
              ] ?? '',
            value: stats?.byEventType?.RETURN_REJECTED ?? 0,
            filter: { assetEventTypes: 'RETURN_REJECTED' },
          },
          {
            label:
              ASSET_RETURN_EVENT_LABELS[
                ETableActionTypeValue.RETURN_CANCELLED
              ] ?? '',
            value: stats?.byEventType?.RETURN_CANCELLED ?? 0,
            filter: { assetEventTypes: 'RETURN_CANCELLED' },
          },
        ],
      },
      {
        id: 'offsite',
        title: 'Repair & External Party',
        icon: ICONS.SETTINGS.WRENCH,
        metrics: [
          {
            label: 'Sent for Repair',
            value: stats?.byEventType?.SENT_FOR_REPAIR ?? 0,
            filter: { assetEventTypes: ETableActionTypeValue.SENT_FOR_REPAIR },
          },
          {
            label: 'Back from Repair',
            value: stats?.byEventType?.REPAIR_RETURNED ?? 0,
            filter: { assetEventTypes: ETableActionTypeValue.REPAIR_RETURNED },
          },
          {
            label: 'External Handover',
            value: stats?.byEventType?.EXTERNAL_HANDOVER ?? 0,
            filter: {
              assetEventTypes: ETableActionTypeValue.EXTERNAL_HANDOVER,
            },
          },
          {
            label: 'Received Back',
            value: stats?.byEventType?.EXTERNAL_RETURNED ?? 0,
            filter: {
              assetEventTypes: ETableActionTypeValue.EXTERNAL_RETURNED,
            },
          },
        ],
      },
    ];

    return applyGroupMetricValueLoading(groups, loading);
  }

  private getPageHeaderConfig(): IPageHeaderConfig {
    return {
      showFinancialYear: true,
      title: `Asset Event History`,
      subtitle: 'Manage asset event history records',
    };
  }
}
