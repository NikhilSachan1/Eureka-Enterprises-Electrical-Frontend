import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { NgClass } from '@angular/common';
import { TableLazyLoadEvent } from 'primeng/table';
import { finalize } from 'rxjs';
import { LoggerService } from '@core/services';
import {
  ConfirmationDialogService,
  RouterNavigationService,
  TableServerSideParamsBuilderService,
  TableService,
} from '@shared/services';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import {
  EButtonActionType,
  IEnhancedTable,
  IOptionDropdown,
  IPageHeaderConfig,
  ITableActionClickEvent,
  ITableSearchFilterFormConfig,
} from '@shared/types';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { SearchFilterComponent } from '@shared/components/search-filter/search-filter.component';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { JobApplicationService } from '../../services/job-application.service';
import {
  buildSearchFilterJobApplicationFormConfig,
  JOB_APPLICATION_ACTION_CONFIG_MAP,
  JOB_APPLICATION_TABLE_ENHANCED_CONFIG,
} from '../../config';
import {
  IJobApplicationGetBaseResponseDto,
  IJobApplicationGetFormDto,
} from '../../types/job-application.dto';
import { IJobApplicationMoveTarget } from '../../types/job-application.interface';
import { JOB_APPLICATION_JOB_OPTIONS_KEY } from '../../constants';
import {
  fullName,
  toJobApplicationRow,
} from '../../utils/job-application.util';

/** HR's list of applications across all jobs. */
@Component({
  selector: 'app-get-job-application',
  imports: [
    NgClass,
    PageHeaderComponent,
    SearchFilterComponent,
    DataTableComponent,
  ],
  templateUrl: './get-job-application.component.html',
  styleUrl: './get-job-application.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetJobApplicationComponent implements OnInit {
  private readonly logger = inject(LoggerService);
  private readonly route = inject(ActivatedRoute);
  private readonly routerNavigationService = inject(RouterNavigationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dataTableService = inject(TableService);
  private readonly jobApplicationService = inject(JobApplicationService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly tableServerSideParamsBuilderService = inject(
    TableServerSideParamsBuilderService
  );

  protected table!: IEnhancedTable;
  protected tableFilterData!: TableLazyLoadEvent;
  protected searchFilterConfig!: ITableSearchFilterFormConfig;

  protected readonly pageHeaderConfig: IPageHeaderConfig = {
    title: 'Applications',
    subtitle:
      'Everyone who applied from the careers page. Open one to see the profile they sent.',
  };

  ngOnInit(): void {
    this.table = this.dataTableService.createTable(
      JOB_APPLICATION_TABLE_ENHANCED_CONFIG
    );
    const jobOptions = (this.route.snapshot.data[
      JOB_APPLICATION_JOB_OPTIONS_KEY
    ] ?? []) as IOptionDropdown[];
    this.searchFilterConfig =
      buildSearchFilterJobApplicationFormConfig(jobOptions);
  }

  private loadJobApplicationList(): void {
    this.table.setLoading(true);
    this.jobApplicationService
      .getJobApplicationList(this.prepareParamData())
      .pipe(
        finalize(() => this.table.setLoading(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ({ records, totalRecords }) => {
          this.table.setData(records.map(toJobApplicationRow));
          this.table.updateTableConfig({ totalRecords });
        },
        error: error => {
          this.table.setLoadError();
          this.logger.logUserAction('Failed to load applications', error);
        },
      });
  }

  private prepareParamData(): IJobApplicationGetFormDto {
    return this.tableServerSideParamsBuilderService.buildQueryParams<IJobApplicationGetFormDto>(
      this.tableFilterData,
      this.table.getHeaders()
    );
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadJobApplicationList();
  }

  protected handleTableActionClick(
    event: ITableActionClickEvent<IJobApplicationGetBaseResponseDto>
  ): void {
    // The data table unwraps each row to its originalRawData (the API record).
    const { actionType, selectedRows } = event;
    const [record] = selectedRows;

    if (actionType === EButtonActionType.VIEW) {
      void this.routerNavigationService.navigateToRoute([
        ROUTE_BASE_PATHS.RECRUITMENT.BASE,
        ROUTE_BASE_PATHS.RECRUITMENT.JOB_APPLICATION,
        ROUTES.RECRUITMENT.JOB_APPLICATION.VIEW,
        record.id,
      ]);
      return;
    }

    const target: IJobApplicationMoveTarget = {
      id: record.id,
      candidateName: fullName(record.candidate),
      jobTitle: record.job.title,
      status: record.status,
    };
    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      JOB_APPLICATION_ACTION_CONFIG_MAP[actionType],
      null,
      false,
      false,
      {
        selectedRecord: [target],
        dialogActionType: actionType,
        onSuccess: () => this.loadJobApplicationList(),
      }
    );
  }
}
