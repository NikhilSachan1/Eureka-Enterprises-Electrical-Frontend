import { FinancialYearService } from '@core/services/financial-year.service';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AppPermissionService, LoggerService } from '@core/services';
import {
  SALARY_STRUCTURE_TABLE_ENHANCED_CONFIG,
  SEARCH_FILTER_SALARY_STRUCTURE_FORM_CONFIG,
} from '@features/payroll-management/config';
import { PayrollService } from '@features/payroll-management/services/payroll.service';
import {
  ISalaryStructureGetBaseResponseDto,
  ISalaryStructureGetFormDto,
  ISalaryStructureGetResponseDto,
} from '@features/payroll-management/types/payroll.dto';
import {
  IEmployeeAnnexure,
  ISalaryStructure,
} from '@features/payroll-management/types/payroll.interface';
import { ROUTE_BASE_PATHS, ROUTES, ICONS } from '@shared/constants';
import {
  DrawerService,
  LoadingService,
  RouterNavigationService,
  TableServerSideParamsBuilderService,
  TableService,
} from '@shared/services';
import {
  EButtonActionType,
  EDrawerSize,
  IEnhancedTable,
  IPageHeaderConfig,
  ITableActionClickEvent,
  ITableSearchFilterFormConfig,
  IButtonConfig,
} from '@shared/types';
import { TableLazyLoadEvent } from 'primeng/table';
import { filter, finalize } from 'rxjs';
import { NavigationEnd, Router } from '@angular/router';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { SearchFilterComponent } from '@shared/components/search-filter/search-filter.component';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { GetSalaryStructureHistoryComponent } from '../get-salary-structure-history/get-salary-structure-history.component';
import { AppPermissionDirective } from '@shared/directives/app-permission.directive';
import { APP_PERMISSION } from '@core/constants';
import { ButtonComponent } from '@shared/components/button/button.component';
import { SalaryAnnexureComponent } from '@features/payroll-management/shared/components/salary-annexure/salary-annexure.component';
import { PAYROLL_MESSAGES } from '@features/payroll-management/constants';
import {
  buildDeductionsAnnexure,
  buildEarningsAnnexure,
  buildEmployerBenefitsAnnexure,
  buildCtcSummary,
  buildNetSalarySummary,
} from '@features/payroll-management/shared/utils/salary-calculation.util';

@Component({
  selector: 'app-get-salary-structure',
  imports: [
    PageHeaderComponent,
    SearchFilterComponent,
    DataTableComponent,
    AppPermissionDirective,
    ButtonComponent,
    SalaryAnnexureComponent,
  ],
  templateUrl: './get-salary-structure.component.html',
  styleUrl: './get-salary-structure.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetSalaryStructureComponent implements OnInit {
  private readonly logger = inject(LoggerService);
  private readonly financialYearService = inject(FinancialYearService);
  private readonly routerNavigationService = inject(RouterNavigationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dataTableService = inject(TableService);
  private readonly payrollService = inject(PayrollService);
  private readonly loadingService = inject(LoadingService);
  private readonly drawerService = inject(DrawerService);
  private readonly tableServerSideFilterAndSortService = inject(
    TableServerSideParamsBuilderService
  );
  private readonly appPermissionService = inject(AppPermissionService);
  private readonly router = inject(Router);

  protected table!: IEnhancedTable;
  protected tableFilterData!: TableLazyLoadEvent;
  protected searchFilterConfig!: ITableSearchFilterFormConfig;
  private readonly annexureRecord =
    signal<ISalaryStructureGetBaseResponseDto | null>(null);
  protected readonly employeeAnnexureData = computed<IEmployeeAnnexure | null>(
    () => {
      const record = this.annexureRecord();
      return record ? this.mapEmployeeAnnexureData(record) : null;
    }
  );

  protected pageHeaderConfig = computed(() => this.getPageHeaderConfig());
  protected readonly hasEmployeeNameFilter = signal(false);

  protected readonly APP_PERMISSION = APP_PERMISSION;
  protected readonly ICONS = ICONS;

  ngOnInit(): void {
    if (this.shouldShowTable()) {
      this.table = this.dataTableService.createTable(
        SALARY_STRUCTURE_TABLE_ENHANCED_CONFIG
      );
      this.searchFilterConfig = SEARCH_FILTER_SALARY_STRUCTURE_FORM_CONFIG;
    } else {
      this.loadSalaryStructure();
    }

    this.router.events
      .pipe(
        filter(
          e =>
            e instanceof NavigationEnd &&
            e.urlAfterRedirects.includes(`/${ROUTES.PAYROLL.STRUCTURE}`) &&
            !e.urlAfterRedirects.match(/\/structure\/[^/]+/)
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.loadSalaryStructure();
      });
  }

  private loadSalaryStructure(): void {
    const isTableVisible = this.shouldShowTable();
    this.annexureRecord.set(null);

    if (isTableVisible) {
      this.checkEmployeeNameFilter();
    }

    const useTableLoader = isTableVisible && !this.hasEmployeeNameFilter();

    if (useTableLoader) {
      this.table.setLoading(true);
    } else {
      this.loadingService.show({
        title: PAYROLL_MESSAGES.LOADING.SALARY_STRUCTURE_LIST,
        message: PAYROLL_MESSAGES.LOADING_MESSAGES.SALARY_STRUCTURE_LIST,
      });
    }

    const paramData = isTableVisible ? this.prepareParamData() : undefined;

    this.payrollService
      .getSalaryStructureList(paramData)
      .pipe(
        finalize(() => {
          if (useTableLoader) {
            this.table.setLoading(false);
          } else {
            this.loadingService.hide();
          }
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: ISalaryStructureGetResponseDto) => {
          const { records, totalRecords } = response;
          if (isTableVisible && this.hasEmployeeNameFilter() === false) {
            const mappedData = this.mapTableData(records);
            this.table.setData(mappedData);
            this.table.updateTableConfig({ totalRecords });
          } else {
            this.annexureRecord.set(records[0] ?? null);
          }
          this.logger.info(
            PAYROLL_MESSAGES.SUCCESS.SALARY_STRUCTURE_LIST_LOADED
          );
        },
        error: error => {
          if (isTableVisible) {
            this.table.setLoadError();
          } else {
            this.annexureRecord.set(null);
          }
          this.logger.error(
            PAYROLL_MESSAGES.ERROR.SALARY_STRUCTURE_LIST_LOAD_FAILED,
            error
          );
        },
      });
  }

  private prepareParamData(): ISalaryStructureGetFormDto {
    // "All" picked: the structures in force today.
    const endDate =
      this.financialYearService.selectedFinancialYearRange()?.endDate;
    const today = new Date();

    return {
      ...this.tableServerSideFilterAndSortService.buildQueryParams<ISalaryStructureGetFormDto>(
        this.tableFilterData,
        this.table.getHeaders()
      ),
      asOfDate: endDate && endDate < today ? endDate : today,
    };
  }

  private mapTableData(
    response: ISalaryStructureGetBaseResponseDto[]
  ): ISalaryStructure[] {
    return response.map((record: ISalaryStructureGetBaseResponseDto) => {
      return {
        id: record.id,
        employeeName:
          `${record.user?.firstName ?? ''} ${record.user?.lastName ?? ''}`.trim(),
        employeeCode: record.user?.employeeId ?? '',
        effectiveFrom: record.effectiveFrom,
        ctc: record.ctc,
        originalRawData: record,
      };
    });
  }

  private mapEmployeeAnnexureData(
    response: ISalaryStructureGetBaseResponseDto
  ): IEmployeeAnnexure {
    return {
      earnings: buildEarningsAnnexure(response),
      deductions: buildDeductionsAnnexure(response),
      employerBenefits: buildEmployerBenefitsAnnexure(response),
      salarySummary: {
        items: [
          {
            title: PAYROLL_MESSAGES.SUMMARY.NET_SALARY,
            ...buildNetSalarySummary(response.netSalary),
          },
          {
            title: PAYROLL_MESSAGES.SUMMARY.ANNUAL_CTC,
            ...buildCtcSummary(response.ctc),
          },
        ],
      },
      notPartCTC: {
        items: [],
      },
      effectiveFrom: response.effectiveFrom,
      originalRawData: response,
    };
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadSalaryStructure();
  }

  private checkEmployeeNameFilter(): void {
    const value = this.tableServerSideFilterAndSortService.getFilterValueByKey(
      this.tableFilterData,
      'employeeName'
    ) as string[];

    const hasValue = value && value.length > 0;
    this.hasEmployeeNameFilter.set(Boolean(hasValue));
  }

  protected handleSalaryStructureTableActionClick(
    event: ITableActionClickEvent<ISalaryStructureGetBaseResponseDto>,
    _isBulk: boolean
  ): void {
    const { actionType, selectedRows } = event;
    const [selectedFirstRow] = selectedRows;

    if (actionType === EButtonActionType.VIEW) {
      this.showSalaryStructureDetailsDrawer(selectedFirstRow);
      return;
    }

    if (actionType === EButtonActionType.EDIT) {
      this.navigateToEditSalaryStructure(selectedFirstRow.id);
      return;
    }
  }

  private showSalaryStructureDetailsDrawer(
    rowData: ISalaryStructureGetBaseResponseDto
  ): void {
    this.logger.logUserAction(
      'Opening salary structure details drawer',
      rowData
    );

    this.drawerService.showDrawer(GetSalaryStructureHistoryComponent, {
      header: `Revision History`,
      subtitle: PAYROLL_MESSAGES.DRAWER.SALARY_STRUCTURE_REVISION_SUBTITLE,
      size: EDrawerSize.MEDIUM,
      componentData: {
        salaryStructure: rowData,
      },
    });
  }

  private navigateToEditSalaryStructure(salaryStructureId: string): void {
    try {
      const routeSegments = [
        ROUTE_BASE_PATHS.PAYROLL,
        ROUTES.PAYROLL.STRUCTURE,
        salaryStructureId,
      ];

      void this.routerNavigationService.navigateToRoute(routeSegments);
    } catch (error) {
      this.logger.error(PAYROLL_MESSAGES.ERROR.NAVIGATION_ERROR, error);
    }
  }

  protected showRevisionHistory(): void {
    const annexureData = this.employeeAnnexureData();
    if (!annexureData?.originalRawData) {
      this.logger.logUserAction(
        'Cannot show revision history - missing salary structure data'
      );
      return;
    }

    this.showSalaryStructureDetailsDrawer(annexureData.originalRawData);
  }

  private getPageHeaderConfig(): IPageHeaderConfig {
    return {
      showFinancialYear: true,
      title: PAYROLL_MESSAGES.PAGE_HEADER.SALARY_STRUCTURE_MANAGEMENT_TITLE,
      subtitle:
        PAYROLL_MESSAGES.PAGE_HEADER.SALARY_STRUCTURE_MANAGEMENT_SUBTITLE,
    };
  }

  private shouldShowTable(): boolean {
    return this.appPermissionService.hasPermission(
      APP_PERMISSION.UI.SALARY_STRUCTURE.TABLE
    );
  }

  protected getRevisionHistoryButtonConfig(): Partial<IButtonConfig> {
    return {
      id: EButtonActionType.VIEW,
      label: 'View Revision History',
      icon: ICONS.COMMON.HISTORY,
    };
  }
}
