import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LoggerService } from '@core/services';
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
} from '@features/payroll-management/types/payroll.dto';
import {
  IPayslip,
  IPayslipTimelineDrawerData,
} from '@features/payroll-management/types/payroll.interface';
import {
  AppConfigurationService,
  ConfirmationDialogService,
  DrawerService,
  GalleryService,
  LoadingService,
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
  IPageHeaderConfig,
  ITableActionClickEvent,
  ITableSearchFilterFormConfig,
} from '@shared/types';
import { TableLazyLoadEvent } from 'primeng/table';
import { finalize } from 'rxjs';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import {
  getMappedValueFromArrayOfObjects,
  formatMonthYear,
} from '@shared/utility';
import { SearchFilterComponent } from '@shared/components/search-filter/search-filter.component';
import { COMMON_PAGE_HEADER_ACTIONS } from '@shared/config/common-page-header-actions.config';
import { APP_CONFIG } from '@core/config';
import { EditPayslipComponent } from '../edit-payslip/edit-payslip.component';
import { PayslipTimelineDrawerComponent } from '../payslip-timeline-drawer/payslip-timeline-drawer.component';
import { PAYSLIP_TIMELINE_DRAWER_TEXT } from '@features/payroll-management/config/payslip-timeline.config';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import { ICONS } from '@shared/constants';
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
  private readonly drawerService = inject(DrawerService);
  private readonly appConfigurationService = inject(AppConfigurationService);
  private readonly authService = inject(AuthService);

  protected table!: IEnhancedTable;
  protected tableFilterData!: TableLazyLoadEvent;
  protected searchFilterConfig!: ITableSearchFilterFormConfig;

  protected readonly APP_CONFIG = APP_CONFIG;

  protected pageHeaderConfig = computed(() => this.getPageHeaderConfig());

  ngOnInit(): void {
    const loggedInUserId = this.authService.getCurrentUser()?.userId;
    this.table = this.dataTableService.createTable(
      createPayslipTableEnhancedConfig(loggedInUserId)
    );
    this.searchFilterConfig = SEARCH_FILTER_PAYSLIP_FORM_CONFIG;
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
    return this.tableServerSideFilterAndSortService.buildQueryParams<IPayslipGetFormDto>(
      this.tableFilterData,
      this.table.getHeaders()
    );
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

    if (actionType === EButtonActionType.EDIT) {
      this.openEditPayslipDrawer(selectedFirstRow);
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const dynamicComponentInputs: any = {
      selectedRecord: selectedRows,
      onSuccess: () => {
        this.loadPayslipList();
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

    const recordDetail = this.preparePayslipRecordDetail(selectedFirstRow);

    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      PAYROLL_ACTION_CONFIG_MAP[actionType],
      recordDetail,
      isBulk,
      !isBulk,
      dynamicComponentInputs
    );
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

  private openEditPayslipDrawer(rowData: IPayslipGetBaseResponseDto): void {
    this.payrollService
      .getPayrollRules()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: rules => {
          this.drawerService.showDrawer(EditPayslipComponent, {
            header:
              `Edit Payslip — ${rowData.user?.firstName ?? ''} ${rowData.user?.lastName ?? ''}`.trim(),
            subtitle: PAYROLL_MESSAGES.DRAWER.EDIT_PAYSLIP_SUBTITLE,
            size: EDrawerSize.MEDIUM,
            componentData: {
              payslip: rowData,
              pfRate: rules.rules?.pf?.employeeRate ?? 0,
              esicRate: rules.rules?.esic?.employeeRate ?? 0,
              onSuccess: () => this.loadPayslipList(),
            },
          });
        },
        error: () => {
          // Fall back — open without rates
          this.drawerService.showDrawer(EditPayslipComponent, {
            header:
              `Edit Payslip — ${rowData.user?.firstName ?? ''} ${rowData.user?.lastName ?? ''}`.trim(),
            subtitle: PAYROLL_MESSAGES.DRAWER.EDIT_PAYSLIP_SUBTITLE,
            size: EDrawerSize.MEDIUM,
            componentData: {
              payslip: rowData,
              pfRate: 0,
              esicRate: 0,
              onSuccess: () => this.loadPayslipList(),
            },
          });
        },
      });
  }

  private openTimelineDrawer(row: IPayslipGetBaseResponseDto): void {
    this.drawerService.showDrawer(PayslipTimelineDrawerComponent, {
      header: PAYSLIP_TIMELINE_DRAWER_TEXT.HEADER,
      subtitle: PAYSLIP_TIMELINE_DRAWER_TEXT.SUBTITLE,
      size: EDrawerSize.SMALL,
      componentData: {
        payslipId: row.id,
        employeeName:
          `${row.user?.firstName ?? ''} ${row.user?.lastName ?? ''}`.trim(),
        period: formatMonthYear(row.month, row.year),
      } satisfies IPayslipTimelineDrawerData,
    });
  }

  private generatePayroll(): void {
    this.logger.logUserAction('Generating payroll');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const dynamicComponentInputs: any = {
      onSuccess: () => {
        this.loadPayslipList();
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

  protected onHeaderButtonClick(actionName: string): void {
    if (actionName === 'generatePayroll') {
      this.generatePayroll();
    }
  }

  private getPageHeaderConfig(): IPageHeaderConfig {
    return {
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
