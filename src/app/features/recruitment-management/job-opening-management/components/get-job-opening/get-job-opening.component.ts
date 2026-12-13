import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TableLazyLoadEvent } from 'primeng/table';
import { finalize } from 'rxjs';
import { LoggerService } from '@core/services';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import {
  AppConfigurationService,
  ConfirmationDialogService,
  DrawerService,
  RouterNavigationService,
  TableServerSideParamsBuilderService,
  TableService,
} from '@shared/services';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { getMappedValueFromArrayOfObjects } from '@shared/utility';
import {
  EButtonActionType,
  EDrawerSize,
  IDataViewDetails,
  IDataViewDetailsWithEntity,
  IEnhancedTable,
  IPageHeaderConfig,
  ITableActionClickEvent,
  ITableSearchFilterFormConfig,
} from '@shared/types';
import { COMMON_PAGE_HEADER_ACTIONS } from '@shared/config/common-page-header-actions.config';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { SearchFilterComponent } from '@shared/components/search-filter/search-filter.component';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { JobOpeningService } from '../../services/job-opening.service';
import { GetJobOpeningDetailComponent } from '../get-job-opening-detail/get-job-opening-detail.component';
import {
  JOB_OPENING_ACTION_CONFIG_MAP,
  JOB_OPENING_TABLE_ENHANCED_CONFIG,
  SEARCH_FILTER_JOB_OPENING_FORM_CONFIG,
} from '../../config';
import {
  IJobOpeningGetBaseResponseDto,
  IJobOpeningGetFormDto,
  IJobOpeningGetResponseDto,
} from '../../types/job-opening.dto';
import { IJobOpening } from '../../types/job-opening.interface';
import { JOB_OPENING_STATUS_LABELS } from '../../constants';
import {
  formatExperienceRange,
  formatSalaryRange,
} from '@features/recruitment-shared/utils/job-opening-format.util';

@Component({
  selector: 'app-get-job-opening',
  imports: [PageHeaderComponent, SearchFilterComponent, DataTableComponent],
  templateUrl: './get-job-opening.component.html',
  styleUrl: './get-job-opening.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetJobOpeningComponent implements OnInit {
  private readonly logger = inject(LoggerService);
  private readonly routerNavigationService = inject(RouterNavigationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dataTableService = inject(TableService);
  private readonly jobOpeningService = inject(JobOpeningService);
  private readonly drawerService = inject(DrawerService);
  private readonly appConfigurationService = inject(AppConfigurationService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly tableServerSideParamsBuilderService = inject(
    TableServerSideParamsBuilderService
  );

  protected table!: IEnhancedTable;
  protected tableFilterData!: TableLazyLoadEvent;
  protected searchFilterConfig!: ITableSearchFilterFormConfig;

  protected pageHeaderConfig = computed(() => this.getPageHeaderConfig());

  ngOnInit(): void {
    this.table = this.dataTableService.createTable(
      JOB_OPENING_TABLE_ENHANCED_CONFIG
    );
    this.searchFilterConfig = SEARCH_FILTER_JOB_OPENING_FORM_CONFIG;
  }

  private loadJobOpeningList(): void {
    this.table.setLoading(true);

    this.jobOpeningService
      .getJobOpeningList(this.prepareParamData())
      .pipe(
        finalize(() => this.table.setLoading(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ({ records, totalRecords }: IJobOpeningGetResponseDto) => {
          this.table.setData(this.mapTableData(records));
          this.table.updateTableConfig({ totalRecords });
        },
        error: error => {
          this.table.setLoadError();
          this.logger.logUserAction('Failed to load job openings', error);
        },
      });
  }

  private prepareParamData(): IJobOpeningGetFormDto {
    return this.tableServerSideParamsBuilderService.buildQueryParams<IJobOpeningGetFormDto>(
      this.tableFilterData,
      this.table.getHeaders()
    );
  }

  private mapTableData(
    records: IJobOpeningGetBaseResponseDto[]
  ): IJobOpening[] {
    return records.map(record => ({
      id: record.id,
      title: record.title,
      designationLabel: record.designation
        ? this.getDesignationLabel(record.designation)
        : '—',
      location: record.location,
      employmentTypeLabel: this.getEmploymentTypeLabel(record.employmentType),
      experience: formatExperienceRange(
        record.experienceMinYears,
        record.experienceMaxYears
      ),
      salary: formatSalaryRange(
        record.salaryMin,
        record.salaryMax,
        record.showSalary
      ),
      openings: record.openings,
      applicationDeadline: record.applicationDeadline,
      statusValue: record.status,
      status: JOB_OPENING_STATUS_LABELS[record.status],
      addedAt: record.createdAt,
      originalRawData: record,
    }));
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadJobOpeningList();
  }

  protected handleJobOpeningTableActionClick(
    event: ITableActionClickEvent<IJobOpeningGetBaseResponseDto>,
    isBulk: boolean
  ): void {
    // The data table already unwraps each row to its originalRawData (the API record).
    const { actionType, selectedRows } = event;
    const [selectedFirstRow] = selectedRows;

    if (actionType === EButtonActionType.VIEW) {
      this.drawerService.showDrawer(GetJobOpeningDetailComponent, {
        header: selectedFirstRow.title,
        subtitle: 'Job opening details',
        size: EDrawerSize.LARGE,
        componentData: { jobOpening: selectedFirstRow },
      });
      return;
    }

    if (actionType === EButtonActionType.EDIT) {
      void this.routerNavigationService.navigateToRoute([
        ROUTE_BASE_PATHS.RECRUITMENT.BASE,
        ROUTE_BASE_PATHS.RECRUITMENT.JOB_OPENING,
        ROUTES.RECRUITMENT.JOB_OPENING.EDIT,
        selectedFirstRow.id,
      ]);
      return;
    }

    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      JOB_OPENING_ACTION_CONFIG_MAP[actionType],
      this.prepareJobOpeningRecordDetail(selectedFirstRow),
      isBulk,
      !isBulk,
      {
        selectedRecord: selectedRows,
        onSuccess: () => this.loadJobOpeningList(),
      }
    );
  }

  private prepareJobOpeningRecordDetail(
    record: IJobOpeningGetBaseResponseDto
  ): IDataViewDetailsWithEntity {
    const entryData: IDataViewDetails['entryData'] = [
      { label: 'Location', value: record.location },
      {
        label: 'Employment Type',
        value: this.getEmploymentTypeLabel(record.employmentType),
      },
      { label: 'Openings', value: String(record.openings) },
      { label: 'Status', value: JOB_OPENING_STATUS_LABELS[record.status] },
    ];

    return {
      details: [{ entryData }],
      entity: {
        name: record.title,
        subtitle: record.designation
          ? this.getDesignationLabel(record.designation)
          : record.location,
      },
    };
  }

  /** Label from the recruitment configuration (falls back to the static list until it loads). */
  private getEmploymentTypeLabel(employmentType: string): string {
    return getMappedValueFromArrayOfObjects(
      this.appConfigurationService.jobEmploymentTypes(),
      employmentType
    );
  }

  private getDesignationLabel(designation: string): string {
    return getMappedValueFromArrayOfObjects(
      this.appConfigurationService.designations(),
      designation
    );
  }

  protected onHeaderButtonClick(actionName: string): void {
    if (actionName !== 'addJobOpening') {
      return;
    }

    void this.routerNavigationService.navigateToRoute([
      ROUTE_BASE_PATHS.RECRUITMENT.BASE,
      ROUTE_BASE_PATHS.RECRUITMENT.JOB_OPENING,
      ROUTES.RECRUITMENT.JOB_OPENING.ADD,
    ]);
  }

  private getPageHeaderConfig(): IPageHeaderConfig {
    return {
      title: 'Job Openings',
      subtitle: 'Jobs listed on the careers page. Only open jobs are public.',
      showHeaderButton: true,
      headerButtonConfig: [
        {
          ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_1,
          label: 'Add Job Opening',
          showInEmptyState: true,
          actionName: 'addJobOpening',
          permission: [APP_PERMISSION.JOB_OPENING.ADD],
        },
      ],
    };
  }
}
