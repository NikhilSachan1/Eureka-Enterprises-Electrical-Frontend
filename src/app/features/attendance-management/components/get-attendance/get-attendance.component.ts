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
import { AttendanceService } from '../../services/attendance.service';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import {
  IDataViewDetails,
  IDataViewDetailsWithEntity,
  IEnhancedTable,
  IEnhancedTableConfig,
  IMetricGroup,
  IPageHeaderConfig,
  ITableActionClickEvent,
  ITableSearchFilterFormConfig,
  EButtonActionType,
  EDataType,
} from '@shared/types';
import { ICONS, ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { LoggerService } from '@core/services';
import {
  ConfirmationDialogService,
  DrawerService,
  RouterNavigationService,
  TableService,
  TableServerSideParamsBuilderService,
  AppConfigurationService,
} from '@shared/services';
import {
  ATTENDANCE_ACTION_CONFIG_MAP,
  ATTENDANCE_TABLE_ENHANCED_CONFIG,
  SEARCH_FILTER_ATTENDANCE_FORM_CONFIG,
} from '../../config';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs/operators';
import {
  IAttendanceGetBaseResponseDto,
  IAttendanceGetFormDto,
  IAttendanceGetResponseDto,
  IAttendanceGetStatsResponseDto,
} from '../../types/attendance.dto';
import { IAttendance } from '../../types/attendance.interface';
import { EAttendanceStatus } from '../../types/attendance.enum';
import { MetricsCardComponent } from '../../../../shared/components/metrics-card/metrics-card.component';
import {
  applyGroupMetricValueLoading,
  getMappedValueFromArrayOfObjects,
} from '@shared/utility';
import { GetAttendanceDetailComponent } from '../get-attendance-detail/get-attendance-detail.component';
import { APP_CONFIG } from '@core/config';
import { SearchFilterComponent } from '@shared/components/search-filter/search-filter.component';
import { TextCasePipe } from '@shared/pipes/text-case.pipe';
import { TableLazyLoadEvent } from 'primeng/table';
import { COMMON_PAGE_HEADER_ACTIONS } from '@shared/config/common-page-header-actions.config';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import {
  formatProjectLocation,
  formatVehicleBrandModel,
  getAssignedDriverDisplayName,
  getAssignedEmployeeDisplayName,
} from '@features/attendance-management/utility/attendance-assignment.util';

@Component({
  selector: 'app-get-attendance',
  imports: [
    DataTableComponent,
    PageHeaderComponent,
    MetricsCardComponent,
    SearchFilterComponent,
    TextCasePipe,
  ],
  providers: [],
  templateUrl: './get-attendance.component.html',
  styleUrl: './get-attendance.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetAttendanceComponent implements OnInit {
  private readonly logger = inject(LoggerService);
  private readonly financialYearService = inject(FinancialYearService);
  private readonly routerNavigationService = inject(RouterNavigationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dataTableService = inject(TableService);
  private readonly attendanceService = inject(AttendanceService);

  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly drawerService = inject(DrawerService);
  private readonly tableServerSideFilterAndSortService = inject(
    TableServerSideParamsBuilderService
  );
  private readonly appConfigurationService = inject(AppConfigurationService);

  protected table!: IEnhancedTable;
  protected tableFilterData!: TableLazyLoadEvent;
  protected searchFilterConfig!: ITableSearchFilterFormConfig;
  private readonly attendanceStats =
    signal<IAttendanceGetStatsResponseDto | null>(null);
  protected readonly ALL_ICONS = ICONS;

  protected pageHeaderConfig = computed(() => this.getPageHeaderConfig());
  protected metricGroups = computed(() => this.getMetricGroups());

  ngOnInit(): void {
    this.table = this.dataTableService.createTable(
      ATTENDANCE_TABLE_ENHANCED_CONFIG as IEnhancedTableConfig
    );
    this.searchFilterConfig = SEARCH_FILTER_ATTENDANCE_FORM_CONFIG;
  }

  private loadAttendanceList(): void {
    this.table.setLoading(true);
    const paramData = this.prepareParamData();

    this.attendanceService
      .getAttendanceList(paramData)
      .pipe(
        finalize(() => this.table.setLoading(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IAttendanceGetResponseDto) => {
          const { records, stats, totalRecords } = response;

          this.appConfigurationService.runAfterTouchedConfiguration(
            () => this.mapTableData(records),
            mappedData => this.table.setData(mappedData)
          );
          this.table.updateTableConfig({ totalRecords });
          this.attendanceStats.set(stats);
          this.logger.logUserAction('Attendance records loaded successfully');
        },
        error: error => {
          this.table.setLoadError();
          this.attendanceStats.set(null);
          this.logger.logUserAction('Failed to load attendance records', error);
        },
      });
  }

  private prepareParamData(): IAttendanceGetFormDto {
    const queryFilterParams =
      this.tableServerSideFilterAndSortService.buildQueryParams<IAttendanceGetFormDto>(
        this.tableFilterData,
        this.table.getHeaders()
      );

    return {
      ...queryFilterParams,
      attendanceDate: clampDateRangeToFinancialYear(
        queryFilterParams.attendanceDate,
        this.financialYearService.selectedFinancialYearRange()
      ),
    };
  }

  private mapTableData(
    response: IAttendanceGetBaseResponseDto[]
  ): IAttendance[] {
    const attendanceStatus = this.appConfigurationService.attendanceStatus();
    const approvalStatus = this.appConfigurationService.approvalStatus();

    return response.map((record: IAttendanceGetBaseResponseDto) => {
      return {
        id: record.id,
        attendanceDate: record.attendanceDate,
        attendanceStatus:
          record.status === EAttendanceStatus.APPROVAL_PENDING
            ? 'Approval Pending'
            : getMappedValueFromArrayOfObjects(attendanceStatus, record.status),
        approvalStatus: getMappedValueFromArrayOfObjects(
          approvalStatus,
          record.approvalStatus
        ),
        employeeName: `${record.user.firstName} ${record.user.lastName}`,
        employeeCode: record.user.employeeId,
        attendanceType: record.attendanceType,
        assignedDrivers: record.assignedDrivers ?? [],
        // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing -- a blank name counts as no project
        projectName: record.site?.name?.trim() || null,
        projectLocation: formatProjectLocation(record.site),
        site: record.site ?? null,
        assignmentSnapshot: {
          vehicleDisplay: record.vehicle?.registrationNo ?? null,
          vehicleBrandModel: formatVehicleBrandModel(record.vehicle),
          assignedDriverDisplay: getAssignedDriverDisplayName(record) ?? null,
          assignedEmployeeDisplay:
            getAssignedEmployeeDisplayName(record) ?? null,
        },
        originalRawData: record,
      } satisfies IAttendance;
    });
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadAttendanceList();
  }

  private getMetricGroups(): IMetricGroup[] {
    const stats = this.attendanceStats();
    const loading = this.table.loading();

    const groups: IMetricGroup[] = [
      {
        id: 'total-records',
        title: 'Total attendance records',
        icon: ICONS.COMMON.LIST,
        layout: 'kpi',
        metrics: [
          {
            label: 'Total records',
            value: stats?.attendance?.total ?? 0,
            filter: { attendanceStatus: null, approvalStatus: null },
          },
        ],
      },
      {
        id: 'attendance-overview',
        title: 'Attendance overview',
        icon: ICONS.ATTENDANCE.CALENDAR,
        metrics: [
          {
            label: 'Present',
            value: stats?.attendance?.present ?? 0,
            filter: { attendanceStatus: 'present' },
          },
          {
            label: 'Absent',
            value: stats?.attendance?.absent ?? 0,
            filter: { attendanceStatus: 'absent' },
          },
          {
            label: 'Leave',
            value: stats?.attendance?.leave ?? 0,
            filter: { attendanceStatus: 'leave' },
          },
          {
            label: 'Holiday',
            value: stats?.attendance?.holiday ?? 0,
            filter: { attendanceStatus: 'holiday' },
          },
        ],
      },
      {
        id: 'check-in-status',
        title: 'Check-in status',
        icon: ICONS.ATTENDANCE.CHECK_IN,
        metrics: [
          {
            label: 'Checked In',
            value: stats?.attendance?.checkedIn ?? 0,
            filter: { attendanceStatus: 'checkedIn' },
          },
          {
            label: 'Not Checked In Yet',
            value: stats?.attendance?.notCheckedInYet ?? 0,
            filter: { attendanceStatus: 'notCheckedInYet' },
          },
          {
            label: 'Checked Out',
            value: stats?.attendance?.checkedOut ?? 0,
            filter: { attendanceStatus: 'checkedOut' },
          },
        ],
      },
      {
        id: 'approval',
        title: 'Approval',
        icon: ICONS.ACTIONS.CHECK_CIRCLE,
        metrics: [
          {
            label: 'Pending',
            value: stats?.approval?.pending ?? 0,
            filter: { approvalStatus: 'pending' },
          },
          {
            label: 'Approved',
            value: stats?.approval?.approved ?? 0,
            filter: { approvalStatus: 'approved' },
          },
          {
            label: 'Rejected',
            value: stats?.approval?.rejected ?? 0,
            filter: { approvalStatus: 'rejected' },
          },
        ],
      },
    ];

    return applyGroupMetricValueLoading(groups, loading);
  }

  protected handleAttendanceTableActionClick(
    event: ITableActionClickEvent<IAttendanceGetBaseResponseDto>,
    isBulk: boolean
  ): void {
    const { actionType, selectedRows } = event;
    const [selectedFirstRow] = selectedRows;

    if (actionType === EButtonActionType.VIEW) {
      this.showAttendanceDetailsDrawer(selectedFirstRow);
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const dynamicComponentInputs: any = {
      selectedRecord: selectedRows,
      onSuccess: () => {
        this.loadAttendanceList();
      },
    };

    if (
      actionType === EButtonActionType.APPROVE ||
      actionType === EButtonActionType.REJECT
    ) {
      dynamicComponentInputs.dialogActionType = actionType;
    }

    const showRecordSummary = !isBulk;
    const recordDetail =
      showRecordSummary || isBulk
        ? this.prepareAttendanceRecordDetail(selectedFirstRow)
        : null;

    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      ATTENDANCE_ACTION_CONFIG_MAP[actionType],
      recordDetail,
      isBulk,
      showRecordSummary,
      dynamicComponentInputs
    );
  }

  private prepareAttendanceRecordDetail(
    selectedRow: IAttendanceGetBaseResponseDto
  ): IDataViewDetailsWithEntity {
    const assignedDriverName = getAssignedDriverDisplayName(selectedRow);
    const assignedEmployeeName = getAssignedEmployeeDisplayName(selectedRow);
    const entryData: IDataViewDetails['entryData'] = [
      {
        label: 'Date',
        value: selectedRow.attendanceDate,
        type: EDataType.DATE,
        format: APP_CONFIG.DATE_FORMATS.DEFAULT,
      },
      {
        label: 'Status',
        value:
          selectedRow.status === EAttendanceStatus.APPROVAL_PENDING
            ? 'Approval Pending'
            : getMappedValueFromArrayOfObjects(
                this.appConfigurationService.attendanceStatus(),
                selectedRow.status
              ),
        type: EDataType.STATUS,
      },
      {
        label: 'Project',
        value: ((): string => {
          const name = selectedRow.site?.name?.trim();
          if (!name) {
            return 'N/A';
          }
          const location = formatProjectLocation(selectedRow.site);
          return location ? `${name} · ${location}` : name;
        })(),
      },
      {
        label: assignedDriverName
          ? assignedDriverName.includes(',')
            ? 'Assigned Drivers'
            : 'Assigned Driver'
          : assignedEmployeeName
            ? 'Assigned Engineer'
            : 'Assigned Driver',
        value: assignedDriverName ?? assignedEmployeeName ?? 'N/A',
      },
    ];

    return {
      details: [
        {
          status: {
            entryType: selectedRow.attendanceType,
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

  private showAttendanceDetailsDrawer(
    rowData: IAttendanceGetBaseResponseDto
  ): void {
    this.logger.logUserAction('Opening attendance details drawer', rowData);

    this.drawerService.showDrawer(GetAttendanceDetailComponent, {
      header: `Attendance Details`,
      subtitle: `Detailed view of attendance`,
      componentData: {
        attendance: rowData,
      },
    });
  }

  protected onHeaderButtonClick(actionName: string): void {
    let navigationRoute: string[] = [];
    if (actionName === 'forceAttendance') {
      navigationRoute = [ROUTE_BASE_PATHS.ATTENDANCE, ROUTES.ATTENDANCE.FORCE];
    } else if (actionName === 'applyAttendance') {
      navigationRoute = [ROUTE_BASE_PATHS.ATTENDANCE, ROUTES.ATTENDANCE.APPLY];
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
      showFinancialYear: true,
      title: 'Attendance Management',
      subtitle: 'Manage attendance records',
      showHeaderButton: true,
      headerButtonConfig: [
        {
          ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_1,
          label: 'Force Attendance',
          icon: ICONS.COMMON.FORCE,
          actionName: 'forceAttendance',
          permission: [APP_PERMISSION.ATTENDANCE.FORCE],
        },
        {
          ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_1,
          label: 'Apply Attendance',
          showInEmptyState: true,
          icon: ICONS.ATTENDANCE.CHECK_IN,
          actionName: 'applyAttendance',
          permission: [APP_PERMISSION.ATTENDANCE.APPLY],
        },
      ],
    };
  }
}
