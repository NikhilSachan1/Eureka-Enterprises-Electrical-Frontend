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
import { LoggerService } from '@core/services';
import {
  AppConfigurationService,
  RouterNavigationService,
  TableServerSideParamsBuilderService,
  TableService,
} from '@shared/services';
import { VehicleService } from '../../services/vehicle.service';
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
import {
  IVehicleEventHistoryGetBaseResponseDto,
  IVehicleEventHistoryGetFormDto,
  IVehicleEventHistoryGetResponseDto,
  IVehicleEventHistoryGetStatsResponseDto,
} from '../../types/vehicle.dto';
import {
  getVehicleEventLabel,
  SEARCH_FILTER_VEHICLE_EVENT_HISTORY_FORM_CONFIG,
  VEHICLE_EVENT_HISTORY_TABLE_ENHANCED_CONFIG,
  VEHICLE_RETURN_EVENT_LABELS,
} from '../../config';
import { finalize } from 'rxjs';
import { IVehicleEventHistory } from '../../types/vehicle.interface';
import {
  applyGroupMetricValueLoading,
  getMappedValueFromArrayOfObjects,
} from '@shared/utility';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { MetricsCardComponent } from '@shared/components/metrics-card/metrics-card.component';
import { SearchFilterComponent } from '@shared/components/search-filter/search-filter.component';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { EmptyMessagesComponent } from '@shared/components/empty-messages/empty-messages.component';

@Component({
  selector: 'app-get-vehicle-event-history',
  imports: [
    PageHeaderComponent,
    MetricsCardComponent,
    SearchFilterComponent,
    DataTableComponent,
    EmptyMessagesComponent,
  ],
  templateUrl: './get-vehicle-event-history.component.html',
  styleUrl: './get-vehicle-event-history.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetVehicleEventHistoryComponent implements OnInit {
  protected readonly ICONS = ICONS;
  private readonly logger = inject(LoggerService);
  private readonly financialYearService = inject(FinancialYearService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dataTableService = inject(TableService);
  private readonly vehicleService = inject(VehicleService);
  private readonly tableServerSideFilterAndSortService = inject(
    TableServerSideParamsBuilderService
  );
  private readonly appConfigurationService = inject(AppConfigurationService);
  private readonly routerNavigationService = inject(RouterNavigationService);

  protected table!: IEnhancedTable;
  protected tableFilterData!: TableLazyLoadEvent;
  protected searchFilterConfig!: ITableSearchFilterFormConfig;
  private readonly vehicleEventHistoryStats =
    signal<IVehicleEventHistoryGetStatsResponseDto | null>(null);
  private readonly vehicleId = signal<string>('');
  protected readonly hasVehicleSelected = computed(() => !!this.vehicleId());
  protected pageHeaderConfig = computed(() => this.getPageHeaderConfig());
  protected metricGroups = computed(() => this.getMetricGroups());
  protected prefillValues = signal<Record<string, unknown> | undefined>(
    undefined
  );

  ngOnInit(): void {
    const vehicleIdFromState =
      this.routerNavigationService.getRouterStateData<string>('vehicleId');

    if (vehicleIdFromState) {
      this.vehicleId.set(vehicleIdFromState);
      this.prefillValues.set({ vehicleName: vehicleIdFromState });
    }

    this.table = this.dataTableService.createTable(
      VEHICLE_EVENT_HISTORY_TABLE_ENHANCED_CONFIG as IEnhancedTableConfig
    );
    this.searchFilterConfig = SEARCH_FILTER_VEHICLE_EVENT_HISTORY_FORM_CONFIG;
  }

  private loadVehicleEventHistory(): void {
    if (!this.vehicleId()) {
      return;
    }

    this.table.setLoading(true);
    const paramData = this.prepareParamData();

    this.vehicleService
      .getVehicleEventHistory(paramData, this.vehicleId())
      .pipe(
        finalize(() => this.table.setLoading(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IVehicleEventHistoryGetResponseDto) => {
          const { records, stats, totalRecords } = response;

          this.appConfigurationService.runAfterTouchedConfiguration(
            () => this.mapTableData(records),
            mappedData => this.table.setData(mappedData)
          );
          this.table.updateTableConfig({ totalRecords });
          this.vehicleEventHistoryStats.set(stats);
          this.logger.logUserAction(
            'Vehicle event history records loaded successfully'
          );
        },
        error: error => {
          this.table.setLoadError();
          this.vehicleEventHistoryStats.set(null);
          this.logger.logUserAction(
            'Failed to load vehicle event history records',
            error
          );
        },
      });
  }

  private prepareParamData(): IVehicleEventHistoryGetFormDto {
    const params =
      this.tableServerSideFilterAndSortService.buildQueryParams<IVehicleEventHistoryGetFormDto>(
        this.tableFilterData,
        this.table.getHeaders()
      );

    return {
      ...params,
      vehicleEventDate: clampDateRangeToFinancialYear(
        params.vehicleEventDate,
        this.financialYearService.selectedFinancialYearRange()
      ),
    };
  }

  private mapTableData(
    response: IVehicleEventHistoryGetBaseResponseDto[]
  ): IVehicleEventHistory[] {
    return response.map((record: IVehicleEventHistoryGetBaseResponseDto) => {
      const fromUser = record.fromUserDetails;
      const toUser = record.toUserDetails;
      const createdBy = record.createdByUser;
      const newHolder = this.resolveNewHolder(
        record.eventType,
        toUser ? `${toUser.firstName} ${toUser.lastName}` : null,
        toUser?.employeeId ?? null,
        fromUser ? `${fromUser.firstName} ${fromUser.lastName}` : null,
        fromUser?.employeeId ?? null
      );

      return {
        eventDate: record.createdAt,
        eventType: getVehicleEventLabel(
          record.eventType,
          getMappedValueFromArrayOfObjects(
            this.appConfigurationService.vehicleEventStatuses(),
            record.eventType
          )
        ),
        // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing -- blank text shows as "-" too
        remarks: record.metadata?.reason?.trim() || '-',
        createdAt: record.createdAt,
        documentKeys: record.documentKeys,
        fromUserName: fromUser
          ? `${fromUser.firstName} ${fromUser.lastName}`
          : null,
        fromUserCode: fromUser?.employeeId ?? null,
        toUserName: newHolder.name,
        toUserCode: newHolder.code,
        createdByName: `${createdBy.firstName} ${createdBy.lastName}`,
        createdByCode: createdBy.employeeId,
      };
    });
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadVehicleEventHistory();
  }

  protected onFilterSubmit(filterData: Record<string, unknown>): void {
    const selectedVehicleId = filterData['vehicleName'] as string | undefined;

    if (selectedVehicleId) {
      this.vehicleId.set(selectedVehicleId);
    } else {
      this.vehicleId.set('');
      this.vehicleEventHistoryStats.set(null);
      this.table.setData([]);
    }
  }

  protected onFilterReset(): void {
    this.vehicleId.set('');
    this.vehicleEventHistoryStats.set(null);
    this.table.setData([]);
  }

  /**
   * A return has no target user, so the backend leaves `toUser` empty and `fromUser` is always the
   * holder. Mirrors handover: initiated / accepted go to the office, rejected / cancelled stay with
   * the holder. A deallocated vehicle also goes back to the office.
   */
  private resolveNewHolder(
    eventType: string,
    toUserName: string | null,
    toUserCode: string | null,
    holderName: string | null,
    holderCode: string | null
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
      default:
        return { name: toUserName, code: toUserCode };
    }
  }

  private getMetricGroups(): IMetricGroup[] {
    const stats = this.vehicleEventHistoryStats();
    const loading = this.table.loading();

    const groups: IMetricGroup[] = [
      {
        id: 'status',
        title: 'Status Events',
        icon: ICONS.COMMON.CAR,
        metrics: [
          {
            label: 'Available',
            value: stats?.byEventType?.AVAILABLE ?? 0,
            filter: { vehicleEventTypes: 'AVAILABLE' },
          },
          {
            label: 'Assigned',
            value: stats?.byEventType?.ASSIGNED ?? 0,
            filter: { vehicleEventTypes: 'ASSIGNED' },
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
            filter: { vehicleEventTypes: 'HANDOVER_INITIATED' },
          },
          {
            label: 'Handover Accepted',
            value: stats?.byEventType?.HANDOVER_ACCEPTED ?? 0,
            filter: { vehicleEventTypes: 'HANDOVER_ACCEPTED' },
          },
          {
            label: 'Handover Rejected',
            value: stats?.byEventType?.HANDOVER_REJECTED ?? 0,
            filter: { vehicleEventTypes: 'HANDOVER_REJECTED' },
          },
          {
            label: 'Handover Cancelled',
            value: stats?.byEventType?.HANDOVER_CANCELLED ?? 0,
            filter: { vehicleEventTypes: 'HANDOVER_CANCELLED' },
          },
          {
            label: 'Deallocated',
            value: stats?.byEventType?.DEALLOCATED ?? 0,
            filter: { vehicleEventTypes: 'DEALLOCATED' },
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
              VEHICLE_RETURN_EVENT_LABELS[
                ETableActionTypeValue.RETURN_INITIATED
              ] ?? '',
            value: stats?.byEventType?.RETURN_INITIATED ?? 0,
            filter: { vehicleEventTypes: 'RETURN_INITIATED' },
          },
          {
            label:
              VEHICLE_RETURN_EVENT_LABELS[
                ETableActionTypeValue.RETURN_ACCEPTED
              ] ?? '',
            value: stats?.byEventType?.RETURN_ACCEPTED ?? 0,
            filter: { vehicleEventTypes: 'RETURN_ACCEPTED' },
          },
          {
            label:
              VEHICLE_RETURN_EVENT_LABELS[
                ETableActionTypeValue.RETURN_REJECTED
              ] ?? '',
            value: stats?.byEventType?.RETURN_REJECTED ?? 0,
            filter: { vehicleEventTypes: 'RETURN_REJECTED' },
          },
          {
            label:
              VEHICLE_RETURN_EVENT_LABELS[
                ETableActionTypeValue.RETURN_CANCELLED
              ] ?? '',
            value: stats?.byEventType?.RETURN_CANCELLED ?? 0,
            filter: { vehicleEventTypes: 'RETURN_CANCELLED' },
          },
        ],
      },
    ];

    return applyGroupMetricValueLoading(groups, loading);
  }

  private getPageHeaderConfig(): IPageHeaderConfig {
    return {
      showFinancialYear: true,
      title: 'Vehicle Event History',
      subtitle: 'Manage vehicle event history records',
    };
  }
}
