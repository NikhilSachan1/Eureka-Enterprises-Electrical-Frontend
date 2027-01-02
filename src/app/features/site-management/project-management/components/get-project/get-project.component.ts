import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { LoggerService } from '@core/services';
import {
  AppConfigurationService,
  AvatarService,
  ConfirmationDialogService,
  DrawerService,
  RouterNavigationService,
  TableServerSideParamsBuilderService,
  TableService,
} from '@shared/services';
import { ProjectService } from '../../services/project.service';
import {
  EButtonActionType,
  EDataType,
  IDataViewDetails,
  IDataViewDetailsWithEntity,
  IMetricGroup,
  IOptionDropdown,
  IPageHeaderConfig,
  ITableActionClickEvent,
  ITableSearchFilterFormConfig,
  TPartyNameParts,
} from '@shared/types';
import { TableLazyLoadEvent } from 'primeng/table';
import {
  IProjectGetBaseResponseDto,
  IProjectGetFormDto,
  IProjectGetResponseDto,
  IProjectGetStatsResponseDto,
} from '../../types/project.dto';
import {
  PROJECT_ACTION_CONFIG_MAP,
  createProjectTableEnhancedConfig,
} from '../../config';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { GetProjectDetailComponent } from '../get-project-detail/get-project-detail.component';
import { ICONS, ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { COMMON_PAGE_HEADER_ACTIONS } from '@shared/config/common-page-header-actions.config';
import { IProject } from '../../types/project.interface';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { MetricsCardComponent } from '@shared/components/metrics-card/metrics-card.component';
import { SearchFilterComponent } from '@shared/components/search-filter/search-filter.component';
import { ChipComponent } from '@shared/components/chip/chip.component';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { PopoverModule } from 'primeng/popover';
import {
  applyGroupMetricValueLoading,
  formatLocation,
  formatPartyName,
  getMappedValueFromArrayOfObjects,
} from '@shared/utility';
import { SEARCH_FILTER_PROJECT_FORM_CONFIG } from '../../config/form/search-filter-project.config';
import { ProjectSiteTypeChipsComponent } from '../project-site-type-chips/project-site-type-chips.component';
import { ProjectDocumentStatusBlockComponent } from '../project-document-status-block/project-document-status-block.component';
import {
  mapProjectSiteTypeDisplays,
  projectSiteTypeTagVariant,
} from '../../utility/project-site-type.util';
import { EVendorType } from '@features/site-management/vendor-management/types/vendor.enum';
import { APP_CONFIG } from '@core/config';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { AppPermissionService } from '@core/services/app-permission.service';
import { ProjectPnlCellComponent } from '@features/site-management/project-profitability/components/project-pnl-cell/project-pnl-cell.component';
import { ProjectListInsightsService } from '../../services/project-list-insights.service';

@Component({
  selector: 'app-get-project',
  imports: [
    PageHeaderComponent,
    MetricsCardComponent,
    SearchFilterComponent,
    ChipComponent,
    DataTableComponent,
    PopoverModule,
    ProjectSiteTypeChipsComponent,
    ProjectDocumentStatusBlockComponent,
    ProjectPnlCellComponent,
  ],
  // Document status and P&L of the rows load in one batch per page.
  providers: [ProjectListInsightsService],
  templateUrl: './get-project.component.html',
  styleUrl: './get-project.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetProjectComponent implements OnInit {
  private readonly logger = inject(LoggerService);
  private readonly listInsights = inject(ProjectListInsightsService);
  private readonly routerNavigationService = inject(RouterNavigationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dataTableService = inject(TableService);
  private readonly projectService = inject(ProjectService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly drawerService = inject(DrawerService);
  private readonly tableServerSideFilterAndSortService = inject(
    TableServerSideParamsBuilderService
  );
  private readonly appConfigurationService = inject(AppConfigurationService);
  private readonly appPermissionService = inject(AppPermissionService);
  private readonly avatarService = inject(AvatarService);

  protected readonly APP_CONFIG = APP_CONFIG;
  protected readonly ICONS = ICONS;

  protected resolveProjectSiteTypeTags(
    siteTypes: readonly string[] | undefined
  ): (IOptionDropdown & { variant: string })[] {
    return mapProjectSiteTypeDisplays(
      siteTypes,
      this.appConfigurationService.projectSiteTypes()
    ).map(item => ({
      ...item,
      variant: projectSiteTypeTagVariant(String(item.value)),
    }));
  }

  protected projectNameLeadBackground(
    projectName: string | null | undefined
  ): string {
    const seed = projectName?.trim() ?? '';
    return `#${this.avatarService.getConsistentColor(seed)}`;
  }

  /** Contractor / vendor as "Name (City, State)". */
  protected partyDisplayName(party: TPartyNameParts): string {
    return formatPartyName(party) ?? '';
  }

  protected stakeholderInitials(value: string | null | undefined): string {
    if (!value?.trim()) {
      return '?';
    }

    return value
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part[0]?.toUpperCase() ?? '')
      .join('');
  }

  private readonly projectSiteTypesDetailTpl = viewChild<TemplateRef<unknown>>(
    'projectSiteTypesDetail'
  );

  protected table = this.dataTableService.createTable(
    createProjectTableEnhancedConfig(this.appPermissionService)
  );
  protected tableFilterData!: TableLazyLoadEvent;
  protected searchFilterConfig!: ITableSearchFilterFormConfig;
  private readonly projectStats = signal<IProjectGetStatsResponseDto | null>(
    null
  );

  protected pageHeaderConfig = computed(() => this.getPageHeaderConfig());
  protected metricGroups = computed(() => this.getMetricGroups());

  ngOnInit(): void {
    this.searchFilterConfig = SEARCH_FILTER_PROJECT_FORM_CONFIG;
  }

  private loadProjectList(): void {
    this.table.setLoading(true);
    const paramData = this.prepareParamData();

    this.projectService
      .getProjectList(paramData)
      .pipe(
        finalize(() => this.table.setLoading(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IProjectGetResponseDto) => {
          const { records, stats, totalRecords } = response;
          // Fresh figures for the rows about to render.
          this.listInsights.reset();

          this.appConfigurationService.runAfterTouchedConfiguration(
            () => this.mapTableData(records),
            mappedData => this.table.setData(mappedData)
          );
          this.table.updateTableConfig({ totalRecords });
          this.projectStats.set(stats ?? null);
          this.logger.logUserAction('Project records loaded successfully');
        },
        error: error => {
          this.table.setLoadError();
          this.projectStats.set(null);
          this.logger.logUserAction('Failed to load project records', error);
        },
      });
  }

  private prepareParamData(): IProjectGetFormDto {
    return this.tableServerSideFilterAndSortService.buildQueryParams<IProjectGetFormDto>(
      this.tableFilterData,
      this.table.getHeaders()
    );
  }

  private mapTableData(response: IProjectGetBaseResponseDto[]): IProject[] {
    return response.map((record: IProjectGetBaseResponseDto) => {
      return {
        id: record.id,
        projectName: record.name,
        siteTypes: record.siteTypes ?? [],
        projectLocation: formatLocation(
          record,
          this.appConfigurationService.states(),
          this.appConfigurationService.cities(),
          { includePincode: false }
        ),
        projectStatus: getMappedValueFromArrayOfObjects(
          this.appConfigurationService.projectStatus(),
          record.status
        ),
        timeLine: record.endDate
          ? [new Date(record.startDate), new Date(record.endDate)]
          : [new Date(record.startDate)],
        workTypes: (record.workTypes ?? []).map(wt =>
          String(
            getMappedValueFromArrayOfObjects(
              this.appConfigurationService.projectWorkTypes(),
              wt
            )
          )
        ),
        stakeholders: {
          company: record.company,
          projectManager: record.managerName?.trim() || null,
          projectManagerContact: record.managerContact ?? null,
          siteContractors: record.siteContractors,
          vendors: record.vendors,
          allocatedEmployees: record.allocatedEmployees,
        },
        originalRawData: record,
      } satisfies IProject;
    });
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadProjectList();
  }

  protected stakeholderContactSubtitle(
    email: string | null | undefined,
    gstNumber: string | null | undefined,
    vendorType?: string | null
  ): string | null {
    const parts: string[] = [];
    const normalizedEmail = email?.trim();

    if (normalizedEmail) {
      parts.push(normalizedEmail);
    }

    const normalizedGst = gstNumber?.trim();
    if (normalizedGst) {
      parts.push(normalizedGst);
    } else if (vendorType === EVendorType.FREELANCER) {
      parts.push(
        String(
          getMappedValueFromArrayOfObjects(
            this.appConfigurationService.vendorTypes(),
            vendorType
          ) || 'Freelancer'
        )
      );
    }

    return parts.length ? parts.join(' | ') : null;
  }

  private getMetricGroups(): IMetricGroup[] {
    const stats = this.projectStats();
    const loading = this.table.loading();

    const groups: IMetricGroup[] = [
      {
        id: 'overview',
        title: 'Total projects',
        icon: ICONS.SITE.BUILDING,
        layout: 'kpi',
        metrics: [
          {
            label: '',
            value: stats?.totalSites ?? 0,
            filter: { projectStatus: null, projectType: null },
          },
        ],
      },
      {
        id: 'status',
        title: 'By Status',
        icon: ICONS.COMMON.CHART,
        metrics: [
          {
            label: 'Upcoming',
            value: stats?.upcomingSites ?? 0,
            filter: { projectStatus: 'upcoming' },
          },
          {
            label: 'Ongoing',
            value: stats?.ongoingSites ?? 0,
            filter: { projectStatus: 'ongoing' },
          },
          {
            label: 'Hold',
            value: stats?.holdSites ?? 0,
            filter: { projectStatus: ['hold', 'on hold'] },
          },
          {
            label: 'Completed',
            value: stats?.completedSites ?? 0,
            filter: { projectStatus: 'completed' },
          },
          {
            label: 'Work Completed',
            value: stats?.workCompletedSites ?? 0,
            filter: { projectStatus: 'work completed' },
          },
        ],
      },
      {
        id: 'projectType',
        title: 'By Project Type',
        icon: ICONS.COMMON.TAG,
        // One row per configured site type; a site with several types counts under each.
        metrics: this.appConfigurationService.projectSiteTypes().map(option => {
          const value = String(option.value);
          const variant = projectSiteTypeTagVariant(value);
          return {
            label: option.label,
            icon:
              variant === 'electrical'
                ? ICONS.COMMON.BOLT
                : variant === 'civil'
                  ? ICONS.SITE.BUILDING
                  : ICONS.COMMON.TAG,
            value: stats?.siteTypeCounts?.[value] ?? 0,
            filter: { projectType: value },
          };
        }),
      },
    ];

    return applyGroupMetricValueLoading(groups, loading);
  }

  protected handleProjectTableActionClick(
    event: ITableActionClickEvent<IProjectGetBaseResponseDto>,
    isBulk: boolean
  ): void {
    const { actionType, selectedRows } = event;
    const [selectedFirstRow] = selectedRows;

    if (actionType === EButtonActionType.VIEW) {
      this.showProjectDetailsDrawer(selectedFirstRow);
      return;
    }

    if (actionType === EButtonActionType.CONTRACTOR_LEDGER) {
      this.navigateToLedger(ROUTES.LEDGER.CONTRACTOR, selectedFirstRow.id);
      return;
    }

    if (actionType === EButtonActionType.VENDOR_LEDGER) {
      this.navigateToLedger(ROUTES.LEDGER.VENDOR, selectedFirstRow.id);
      return;
    }

    if (actionType === EButtonActionType.EDIT) {
      this.navigateToEditProject(selectedFirstRow.id);
      return;
    }

    if (actionType === EButtonActionType.WORKSPACE) {
      this.navigateToProjectWorkspace(selectedFirstRow);
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const dynamicComponentInputs: any = {
      selectedRecord: selectedRows,
      onSuccess: () => {
        this.appConfigurationService.refreshProjectListDropdowns();
        this.loadProjectList();
      },
    };

    const recordDetail = this.prepareProjectRecordDetail(selectedFirstRow);
    const detailTpl = this.projectSiteTypesDetailTpl();

    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      {
        ...PROJECT_ACTION_CONFIG_MAP[actionType],
        ...(detailTpl
          ? {
              detailViewCustomTemplates: {
                projectSiteTypes: detailTpl,
              },
            }
          : {}),
      },
      recordDetail,
      isBulk,
      !isBulk,
      dynamicComponentInputs
    );
  }

  private prepareProjectRecordDetail(
    selectedRow: IProjectGetBaseResponseDto
  ): IDataViewDetailsWithEntity {
    const entryData: IDataViewDetails['entryData'] = [
      {
        label: 'Project Type',
        value: selectedRow.siteTypes ?? [],
        customTemplateKey: 'projectSiteTypes',
      },
      {
        label: 'Time Line',
        value: [selectedRow.startDate, selectedRow.endDate],
        type: EDataType.RANGE,
        dataType: EDataType.DATE,
        format: APP_CONFIG.DATE_FORMATS.DEFAULT,
      },
      {
        label: 'Address',
        value: formatLocation(
          selectedRow,
          this.appConfigurationService.states(),
          this.appConfigurationService.cities()
        ),
      },
    ];
    return {
      details: [
        {
          status: {
            approvalStatus: getMappedValueFromArrayOfObjects(
              this.appConfigurationService.projectStatus(),
              selectedRow.status
            ),
          },
          entryData,
        },
      ],
      entity: {
        name: selectedRow.name,
        subtitle: formatLocation(
          selectedRow,
          this.appConfigurationService.states(),
          this.appConfigurationService.cities()
        ),
      },
    };
  }

  private showProjectDetailsDrawer(rowData: IProjectGetBaseResponseDto): void {
    this.logger.logUserAction('Opening project details drawer', rowData);

    this.drawerService.showDrawer(GetProjectDetailComponent, {
      header: `Project Details`,
      subtitle: `Detailed view of project`,
      componentData: {
        project: rowData,
      },
    });
  }

  /** Contractor or vendor ledger, filtered to this project. */
  private navigateToLedger(ledger: string, projectId: string): void {
    void this.routerNavigationService.navigateWithQueryParams(
      [ROUTE_BASE_PATHS.SITE.BASE, ROUTE_BASE_PATHS.SITE.LEDGER, ledger],
      { projectName: projectId }
    );
  }

  private navigateToEditProject(projectId: string): void {
    try {
      const routeSegments = [
        ROUTE_BASE_PATHS.SITE.BASE,
        ROUTE_BASE_PATHS.SITE.PROJECT,
        ROUTES.SITE.PROJECT.EDIT,
        projectId,
      ];

      void this.routerNavigationService.navigateToRoute(routeSegments);
    } catch (error) {
      this.logger.logUserAction(
        'Navigation error while editing project',
        error
      );
    }
  }

  private navigateToProjectWorkspace(
    selectedRow: IProjectGetBaseResponseDto
  ): void {
    try {
      const routeSegments = [
        ROUTE_BASE_PATHS.SITE.BASE,
        ROUTE_BASE_PATHS.SITE.PROJECT,
        ROUTES.SITE.PROJECT.WORKSPACE,
      ];
      void this.routerNavigationService.navigateWithQueryParams(routeSegments, {
        projectId: selectedRow.id,
      });
    } catch (error) {
      this.logger.logUserAction(
        'Navigation error while opening project workspace',
        error
      );
    }
  }

  protected onHeaderButtonClick(actionName: string): void {
    let navigationRoute: string[] = [];
    if (actionName === 'addProject') {
      navigationRoute = [
        ROUTE_BASE_PATHS.SITE.BASE,
        ROUTE_BASE_PATHS.SITE.PROJECT,
        ROUTES.SITE.PROJECT.ADD,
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
      title: 'Project Management',
      subtitle: 'Manage project records',
      showHeaderButton: true,
      headerButtonConfig: [
        {
          ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_1,
          label: 'Add Project',
          showInEmptyState: true,
          actionName: 'addProject',
          permission: [APP_PERMISSION.PROJECT.ADD],
        },
      ],
    };
  }
}
