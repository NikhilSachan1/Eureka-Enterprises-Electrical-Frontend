import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { filter, finalize, map, startWith } from 'rxjs/operators';
import { AppPermissionService, LoggerService } from '@core/services';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { GetProjectTimelineComponent } from '@features/site-management/project-timeline/components/get-project-timeline/get-project-timeline.component';
import { NavTabsComponent } from '@shared/components/nav-tabs/nav-tabs.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { SearchFilterComponent } from '@shared/components/search-filter/search-filter.component';
import { ICONS, ROUTES } from '@shared/constants';
import { FormService, InputFieldConfigService } from '@shared/services';
import {
  EDataType,
  ETabMode,
  IEnhancedForm,
  IInputFieldsConfig,
  IPageHeaderConfig,
  ITabItem,
  ITableSearchFilterFormConfig,
  ITrackedFields,
} from '@shared/types';
import { SEARCH_FILTER_PROJECT_WORKSPACE_FORM_CONFIG } from '../../config/form/search-filter-project-workspace.config';
import { ProjectService } from '../../services/project.service';
import { ProjectWorkspaceContextService } from '../../services/project-workspace-context.service';
import { IProjectOverviewGetResponseDto } from '../../types/project.dto';
import { IProjectWorkspaceSearchFilterFormDto } from '../../types/project.interface';
import { ProjectWorkspaceInfoCardComponent } from '../project-workspace-info-card/project-workspace-info-card.component';
import { ProjectDocumentStatusBlockComponent } from '../project-document-status-block/project-document-status-block.component';
import {
  applyProjectDateRangeFromOverview,
  resetProjectDateField,
  setProjectDateFieldLoading,
} from '../../utility/project-overview-date.util';

import { TooltipModule } from 'primeng/tooltip';
const OVERVIEW_EXPANDED_KEY = 'project_workspace_overview_expanded';

function readOverviewExpanded(): boolean {
  try {
    return localStorage.getItem(OVERVIEW_EXPANDED_KEY) !== '0';
  } catch {
    return true;
  }
}

@Component({
  selector: 'app-get-project-workspace',
  imports: [
    NavTabsComponent,
    GetProjectTimelineComponent,
    ProjectWorkspaceInfoCardComponent,
    ProjectDocumentStatusBlockComponent,
    PageHeaderComponent,
    SearchFilterComponent,
    TooltipModule,
  ],
  templateUrl: './get-project-workspace.component.html',
  styleUrl: './get-project-workspace.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetProjectWorkspaceComponent {
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly logger = inject(LoggerService);
  private readonly projectService = inject(ProjectService);
  private readonly formService = inject(FormService);
  private readonly inputFieldConfigService = inject(InputFieldConfigService);
  private readonly appPermissionService = inject(AppPermissionService);
  protected readonly workspaceContext = inject(ProjectWorkspaceContextService);

  private readonly searchFilterRef = viewChild<SearchFilterComponent>(
    SearchFilterComponent
  );
  private workspaceFilterForm?: IEnhancedForm<IProjectWorkspaceSearchFilterFormDto>;
  private pendingAutoSearchProjectId: string | undefined;
  private readonly trackedWorkspaceFields = signal<
    ITrackedFields<IProjectWorkspaceSearchFilterFormDto> | undefined
  >(undefined);

  protected readonly selectedProjectId =
    this.workspaceContext.selectedProjectId;
  protected readonly projectOverview = this.workspaceContext.projectOverview;
  protected readonly filterPrefillValues = signal<
    Partial<IProjectWorkspaceSearchFilterFormDto>
  >({});
  protected readonly showOverviewPanel = signal(false);
  /** Document status and activity tiles under the project strip; the choice is remembered. */
  protected readonly overviewExpanded = signal(readOverviewExpanded());
  protected readonly isProjectOverviewLoading = signal(false);

  private readonly overviewProjectId = signal<string | undefined>(undefined);

  readonly tabModeType = ETabMode.ROUTER_OUTLET;
  icons = ICONS;

  private readonly routerUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(event => event.urlAfterRedirects),
      startWith(this.router.url)
    ),
    { initialValue: this.router.url }
  );

  protected readonly activeFilterTab = computed(() =>
    this.resolveProjectWorkspaceFilterTab(this.routerUrl())
  );

  protected readonly searchFilterConfig = computed(() =>
    this.buildProjectWorkspaceSearchFilterConfig()
  );

  protected readonly workspaceDocContext = computed(() =>
    this.resolveWorkspaceDocContext(this.routerUrl())
  );

  protected readonly visibleFilterFieldNames = computed(() =>
    this.getVisibleFilterFieldNames(
      this.activeFilterTab(),
      this.workspaceDocContext()
    )
  );

  protected readonly visibleWorkspaceTabs = computed((): ITabItem[] =>
    this.buildWorkspaceTabs()
  );

  protected toggleOverview(): void {
    const next = !this.overviewExpanded();
    this.overviewExpanded.set(next);
    try {
      localStorage.setItem(OVERVIEW_EXPANDED_KEY, next ? '1' : '0');
    } catch {
      // Storage blocked — the choice lasts for this visit only.
    }
  }

  protected readonly canViewProjectTimeline = computed(() =>
    this.appPermissionService.hasPermission(APP_PERMISSION.PROJECT.TIMELINE)
  );

  protected readonly pageHeaderConfig = computed(() =>
    this.buildPageHeaderConfig()
  );

  constructor() {
    this.activatedRoute.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(params => {
        this.applyRoutedProject(
          params.get('projectId') ?? params.get('projectName') ?? undefined
        );
      });

    effect(() => {
      const trackedProjectId = this.trackedWorkspaceFields()?.projectName?.();
      this.onProjectChange(
        typeof trackedProjectId === 'string' ? trackedProjectId : undefined
      );
    });

    // Document tabs filter through the workspace filter bar when a metric is clicked.
    effect(() => {
      const searchFilter = this.searchFilterRef() ?? null;
      untracked(() =>
        this.workspaceContext.setMetricFilterTarget(searchFilter)
      );
    });

    effect(() => {
      const tab = this.activeFilterTab();
      const docContext = this.workspaceDocContext();
      untracked(() => this.syncAppliedFiltersToActiveTab(tab, docContext));
    });
  }

  protected onFilterFormReady(
    form: IEnhancedForm<Record<string, unknown>>
  ): void {
    this.workspaceFilterForm =
      form as IEnhancedForm<IProjectWorkspaceSearchFilterFormDto>;

    this.trackedWorkspaceFields.set(
      this.formService.trackMultipleFieldChanges<IProjectWorkspaceSearchFilterFormDto>(
        this.workspaceFilterForm.formGroup,
        ['projectName'],
        this.destroyRef
      )
    );

    const appliedFilters = this.workspaceContext.rawFilters();
    if (Object.keys(appliedFilters).length > 0) {
      this.workspaceFilterForm.patch(
        appliedFilters as Partial<IProjectWorkspaceSearchFilterFormDto>
      );
      this.searchFilterRef()?.markFilterSubmitted();
      this.showOverviewPanel.set(!!appliedFilters.projectName);
    }

    const overview = this.workspaceContext.projectOverview();
    if (this.overviewProjectId() && overview) {
      this.bindOverviewDropdownOptions(overview);
      this.patchWorkspaceDateRangeField(overview);
    }

    if (this.pendingAutoSearchProjectId) {
      this.pendingAutoSearchProjectId = undefined;
      queueMicrotask(() => {
        const searchFilter = this.searchFilterRef();
        if (searchFilter) {
          searchFilter.submitFilter();
          return;
        }

        if (this.workspaceFilterForm) {
          this.onFilterSubmit(
            this.workspaceFilterForm.getData() as Record<string, unknown>
          );
        }
      });
    }
  }

  protected onFilterSubmit(data: Record<string, unknown>): void {
    const formData = {
      ...data,
      ...(this.workspaceFilterForm?.getRawData() ?? {}),
    } as Record<string, unknown>;

    const visibleFilters = this.pickVisibleFilterValues(
      formData,
      this.visibleFilterFieldNames()
    );

    this.filterPrefillValues.set({
      ...(formData as IProjectWorkspaceSearchFilterFormDto),
    });
    this.workspaceContext.applyFilters(visibleFilters);
    this.showOverviewPanel.set(!!visibleFilters.projectName);
  }

  protected onFilterReset(): void {
    this.filterPrefillValues.set({});
    this.showOverviewPanel.set(false);
    this.clearProjectOverviewState();
    this.workspaceContext.resetFilters();
  }

  private applyRoutedProject(projectId: string | undefined): void {
    const formProjectId =
      this.workspaceFilterForm?.formGroup.get('projectName')?.value;
    const currentProjectId =
      typeof formProjectId === 'string' && formProjectId.length > 0
        ? formProjectId
        : undefined;

    if (this.workspaceFilterForm && currentProjectId === projectId) {
      return;
    }

    if (!projectId) {
      this.pendingAutoSearchProjectId = undefined;
      if (
        !this.workspaceFilterForm &&
        !this.workspaceContext.rawFilters().projectName &&
        !this.workspaceContext.activeProjectId()
      ) {
        return;
      }

      this.filterPrefillValues.set({});
      this.showOverviewPanel.set(false);
      this.clearProjectOverviewState();
      this.workspaceContext.setActiveProjectId(undefined);
      const filtersWithoutProject = { ...this.workspaceContext.rawFilters() };
      delete filtersWithoutProject.projectName;

      if (!this.workspaceFilterForm) {
        this.workspaceContext.applyFilters(filtersWithoutProject);
        return;
      }

      this.workspaceFilterForm.formGroup.patchValue({ projectName: null });
      this.searchFilterRef()?.submitFilter();
      return;
    }

    this.filterPrefillValues.set({ projectName: projectId });
    this.workspaceContext.setActiveProjectId(projectId);
    if (!this.workspaceFilterForm) {
      this.pendingAutoSearchProjectId = projectId;
      return;
    }

    this.workspaceFilterForm.formGroup.patchValue({ projectName: projectId });
    this.searchFilterRef()?.submitFilter();
  }

  private onProjectChange(projectId: string | undefined): void {
    this.workspaceContext.setActiveProjectId(projectId);

    if (!projectId) {
      this.showOverviewPanel.set(false);
      this.clearProjectOverviewState();
      return;
    }

    if (projectId !== this.workspaceContext.selectedProjectId()) {
      this.showOverviewPanel.set(false);
    }

    if (projectId === this.overviewProjectId()) {
      return;
    }

    this.loadProjectOverview(projectId);
  }

  private loadProjectOverview(projectId: string): void {
    this.isProjectOverviewLoading.set(true);
    this.patchAllOverviewDropdowns(fieldName =>
      this.buildOverviewDropdownConfig(fieldName, [], true)
    );
    this.setWorkspaceDateRangeLoading(true);

    this.projectService
      .getProjectOverview(projectId)
      .pipe(
        finalize(() => this.isProjectOverviewLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IProjectOverviewGetResponseDto) => {
          this.overviewProjectId.set(projectId);
          this.workspaceContext.setProjectOverview(response, projectId);
          this.bindOverviewDropdownOptions(response);
          this.patchWorkspaceDateRangeField(response);
        },
        error: error => {
          this.clearProjectOverviewState();
          this.logger.error('Failed to load project overview', error);
        },
      });
  }

  private bindOverviewDropdownOptions(
    overview: IProjectOverviewGetResponseDto
  ): void {
    const dropdownIds = this.extractOverviewDropdownIds(overview);

    this.patchAllOverviewDropdowns(fieldName =>
      this.buildOverviewDropdownConfig(fieldName, dropdownIds[fieldName], false)
    );
  }

  private clearProjectOverviewState(): void {
    this.overviewProjectId.set(undefined);
    this.workspaceContext.setProjectOverview(null);
    this.resetOverviewDropdownFields();
    this.resetWorkspaceDateRangeField();
  }

  private resetOverviewDropdownFields(): void {
    this.patchAllOverviewDropdowns(fieldName =>
      this.getOverviewFieldBaseConfig(fieldName)
    );
  }

  private getOverviewFieldBaseConfig(
    fieldName: 'companyName' | 'contractorName' | 'vendorName'
  ): IInputFieldsConfig {
    const rawFieldConfig =
      SEARCH_FILTER_PROJECT_WORKSPACE_FORM_CONFIG.fields[fieldName];

    return {
      ...this.inputFieldConfigService.getInputFieldConfig(
        EDataType.MULTI_SELECT,
        rawFieldConfig
      ),
      haveFullWidth: true,
    };
  }

  private patchAllOverviewDropdowns(
    buildConfig: (
      fieldName: 'companyName' | 'contractorName' | 'vendorName'
    ) => IInputFieldsConfig
  ): void {
    const searchFilter = this.searchFilterRef();
    if (!searchFilter) {
      return;
    }

    (['companyName', 'contractorName', 'vendorName'] as const).forEach(
      fieldName => {
        searchFilter.updateFieldConfig(fieldName, buildConfig(fieldName));
      }
    );

    queueMicrotask(() => this.changeDetectorRef.detectChanges());
  }

  private buildOverviewDropdownConfig(
    fieldName: 'companyName' | 'contractorName' | 'vendorName',
    availableIds: string[],
    loading: boolean
  ): IInputFieldsConfig {
    const defaultFieldConfig = this.getOverviewFieldBaseConfig(fieldName);
    const defaultMultiSelectConfig = defaultFieldConfig.multiSelectConfig;
    if (!defaultMultiSelectConfig) {
      return defaultFieldConfig;
    }

    const base =
      this.workspaceFilterForm?.fieldConfigs[fieldName] ?? defaultFieldConfig;

    return {
      ...base,
      haveFullWidth: true,
      multiSelectConfig: {
        ...defaultMultiSelectConfig,
        ...(availableIds.length
          ? { filterOptions: { include: availableIds } }
          : {
              optionsDropdown: [],
              dynamicDropdown: undefined,
              filterOptions: undefined,
              emptyMessage: this.getOverviewDropdownEmptyMessage(fieldName),
            }),
        loading,
      },
    };
  }

  private extractOverviewDropdownIds(
    overview: IProjectOverviewGetResponseDto
  ): {
    companyName: string[];
    contractorName: string[];
    vendorName: string[];
  } {
    return {
      companyName: overview.site?.company?.id ? [overview.site.company.id] : [],
      contractorName: (overview.contractors ?? [])
        .map(contractor => contractor?.id)
        .filter((id): id is string => !!id),
      vendorName: (overview.vendors ?? [])
        .map(vendor => vendor?.id)
        .filter((id): id is string => !!id),
    };
  }

  private getOverviewDropdownEmptyMessage(
    fieldName: 'companyName' | 'contractorName' | 'vendorName'
  ): string {
    if (fieldName === 'companyName') {
      return 'No company found';
    }
    if (fieldName === 'contractorName') {
      return 'No contractor found';
    }
    return 'No vendor found';
  }

  private patchWorkspaceDateRangeField(
    overview: IProjectOverviewGetResponseDto
  ): void {
    if (!this.workspaceFilterForm) {
      return;
    }

    applyProjectDateRangeFromOverview(
      this.workspaceFilterForm as unknown as IEnhancedForm<
        Record<string, unknown>
      >,
      'dateRange',
      SEARCH_FILTER_PROJECT_WORKSPACE_FORM_CONFIG.fields.dateRange?.dateConfig,
      overview
    );

    this.syncWorkspaceDateRangeFieldConfig();
  }

  private setWorkspaceDateRangeLoading(loading: boolean): void {
    if (!this.workspaceFilterForm) {
      return;
    }

    setProjectDateFieldLoading(
      this.workspaceFilterForm as unknown as IEnhancedForm<
        Record<string, unknown>
      >,
      'dateRange',
      loading
    );

    this.syncWorkspaceDateRangeFieldConfig();
  }

  private syncWorkspaceDateRangeFieldConfig(): void {
    const searchFilter = this.searchFilterRef();
    const dateRangeConfig = this.workspaceFilterForm?.fieldConfigs.dateRange;
    if (searchFilter && dateRangeConfig) {
      searchFilter.updateFieldConfig('dateRange', dateRangeConfig);
    }

    queueMicrotask(() => this.changeDetectorRef.detectChanges());
  }

  private resetWorkspaceDateRangeField(): void {
    if (!this.workspaceFilterForm) {
      return;
    }

    resetProjectDateField(
      this.workspaceFilterForm as unknown as IEnhancedForm<
        Record<string, unknown>
      >,
      'dateRange',
      SEARCH_FILTER_PROJECT_WORKSPACE_FORM_CONFIG.fields.dateRange?.dateConfig
    );

    this.syncWorkspaceDateRangeFieldConfig();
  }

  private resolveWorkspaceDocContext(url: string): string | null {
    const { CONTRACTOR_DOC, VENDOR_DOC } = ROUTES.SITE.PROJECT;
    const segments = url.split('?')[0].split('/').filter(Boolean);

    if (segments.includes(VENDOR_DOC)) {
      return VENDOR_DOC;
    }

    if (segments.includes(CONTRACTOR_DOC)) {
      return CONTRACTOR_DOC;
    }

    return null;
  }

  private resolveProjectWorkspaceFilterTab(url: string): string {
    const {
      PROFITABILITY,
      DAILY_PROGRESS,
      GST_SUMMARY,
      TDS_SUMMARY,
      ALLOCATION_HISTORY,
      CONTRACTOR_LEDGER,
      VENDOR_LEDGER,
      WORKSPACE_DOC,
    } = ROUTES.SITE.PROJECT;
    // On the ledger only the project shows here; the ledger has its own filters below.
    const filterTabKeys = new Set<string>([
      PROFITABILITY,
      DAILY_PROGRESS,
      GST_SUMMARY,
      TDS_SUMMARY,
      ALLOCATION_HISTORY,
      CONTRACTOR_LEDGER,
      VENDOR_LEDGER,
      ...Object.values(WORKSPACE_DOC),
    ]);
    const segments = url.split('?')[0].split('/').filter(Boolean);

    for (let i = segments.length - 1; i >= 0; i--) {
      if (filterTabKeys.has(segments[i])) {
        return segments[i];
      }
    }

    return PROFITABILITY;
  }

  private buildProjectWorkspaceSearchFilterConfig(): ITableSearchFilterFormConfig<IProjectWorkspaceSearchFilterFormDto> {
    const fields = Object.fromEntries(
      Object.entries(SEARCH_FILTER_PROJECT_WORKSPACE_FORM_CONFIG.fields).map(
        ([key, field]) => {
          const rest = { ...(field as Record<string, unknown>) };
          delete rest['visibleOnTabs'];
          return [key, rest];
        }
      )
    ) as ITableSearchFilterFormConfig<IProjectWorkspaceSearchFilterFormDto>['fields'];

    return { ...SEARCH_FILTER_PROJECT_WORKSPACE_FORM_CONFIG, fields };
  }

  private getVisibleFilterFieldNames(
    tab: string,
    docContext: string | null
  ): string[] {
    const { CONTRACTOR_DOC, VENDOR_DOC } = ROUTES.SITE.PROJECT;

    return Object.entries(SEARCH_FILTER_PROJECT_WORKSPACE_FORM_CONFIG.fields)
      .filter(([fieldName, field]) => {
        if (
          !this.isFieldVisibleForTab(field as { visibleOnTabs?: string[] }, tab)
        ) {
          return false;
        }

        if (docContext === VENDOR_DOC && fieldName === 'contractorName') {
          return false;
        }

        if (docContext === CONTRACTOR_DOC && fieldName === 'vendorName') {
          return false;
        }

        return true;
      })
      .map(([fieldName]) => fieldName);
  }

  private pickVisibleFilterValues(
    data: Record<string, unknown>,
    visibleFieldNames: string[]
  ): IProjectWorkspaceSearchFilterFormDto {
    const filters: IProjectWorkspaceSearchFilterFormDto = {};

    visibleFieldNames.forEach(fieldName => {
      const value = data[fieldName];
      if (!this.hasFilterValue(value)) {
        return;
      }

      filters[fieldName as keyof IProjectWorkspaceSearchFilterFormDto] =
        value as never;
    });

    return filters;
  }

  private pickHiddenAppliedFilters(
    appliedFilters: IProjectWorkspaceSearchFilterFormDto,
    visibleFieldNames: string[]
  ): IProjectWorkspaceSearchFilterFormDto {
    const hiddenFilters: IProjectWorkspaceSearchFilterFormDto = {};
    const visible = new Set(visibleFieldNames);

    Object.entries(appliedFilters).forEach(([fieldName, value]) => {
      if (visible.has(fieldName) || !this.hasFilterValue(value)) {
        return;
      }

      hiddenFilters[fieldName as keyof IProjectWorkspaceSearchFilterFormDto] =
        value as never;
    });

    return hiddenFilters;
  }

  private hasFilterValue(value: unknown): boolean {
    if (value === null || value === undefined || value === '') {
      return false;
    }

    if (Array.isArray(value)) {
      return value.length > 0;
    }

    return true;
  }

  private syncAppliedFiltersToActiveTab(
    tab: string,
    docContext: string | null
  ): void {
    const formData = {
      ...(this.filterPrefillValues() as Record<string, unknown>),
      ...(this.workspaceFilterForm?.getRawData() ?? {}),
    };
    const appliedFilters = this.workspaceContext.rawFilters();
    const source = Object.values(formData).some(value =>
      this.hasFilterValue(value)
    )
      ? formData
      : (appliedFilters as Record<string, unknown>);

    if (!Object.values(source).some(value => this.hasFilterValue(value))) {
      return;
    }

    const visibleFieldNames = this.getVisibleFilterFieldNames(tab, docContext);
    const visibleFilters = this.pickVisibleFilterValues(
      source,
      visibleFieldNames
    );
    const nextFilters: IProjectWorkspaceSearchFilterFormDto = {
      ...this.pickHiddenAppliedFilters(appliedFilters, visibleFieldNames),
      ...visibleFilters,
    };

    if (this.areWorkspaceFiltersEqual(appliedFilters, nextFilters)) {
      return;
    }

    this.workspaceContext.applyFilters(nextFilters, { notifyTabs: false });
  }

  private areWorkspaceFiltersEqual(
    current: IProjectWorkspaceSearchFilterFormDto,
    next: IProjectWorkspaceSearchFilterFormDto
  ): boolean {
    const keys = new Set([
      ...Object.keys(current),
      ...Object.keys(next),
    ]) as Set<keyof IProjectWorkspaceSearchFilterFormDto>;

    for (const key of keys) {
      if (
        JSON.stringify(current[key] ?? null) !==
        JSON.stringify(next[key] ?? null)
      ) {
        return false;
      }
    }

    return true;
  }

  private isFieldVisibleForTab(
    field: { visibleOnTabs?: string[] },
    tab: string
  ): boolean {
    return !field.visibleOnTabs?.length || field.visibleOnTabs.includes(tab);
  }

  private buildWorkspaceTabs(): ITabItem[] {
    const {
      PROJECT,
      PO_DOC,
      ADVANCE_PAYMENT_DOC,
      JMC_DOC,
      REPORT_DOC,
      INVOICE_DOC,
      PAYMENT_REQUEST_DOC,
      BOOK_PAYMENT_DOC,
      BANK_TRANSFER_DOC,
      GST,
      TDS,
      DSR,
      LEDGER,
    } = APP_PERMISSION;

    return [
      {
        route: ROUTES.SITE.PROJECT.PROFITABILITY,
        label: 'Profitability',
        icon: this.icons.COMMON.CHART,
        visible: this.appPermissionService.hasPermission(PROJECT.PROFITABILITY),
      },
      {
        route: ROUTES.SITE.PROJECT.CONTRACTOR_DOC,
        label: 'Contractor (Sales)',
        icon: this.icons.COMMON.FILE,
        visible: this.appPermissionService.hasAnyPermission([
          PO_DOC.TABLE_VIEW,
          JMC_DOC.TABLE_VIEW,
          REPORT_DOC.TABLE_VIEW,
          INVOICE_DOC.TABLE_VIEW,
          BANK_TRANSFER_DOC.TABLE_VIEW,
          GST.TABLE_VIEW,
          TDS.TABLE_VIEW,
        ]),
      },
      {
        route: ROUTES.SITE.PROJECT.VENDOR_DOC,
        label: 'Vendor (Purchase)',
        icon: this.icons.COMMON.FILE,
        visible: this.appPermissionService.hasAnyPermission([
          PO_DOC.TABLE_VIEW,
          ADVANCE_PAYMENT_DOC.TABLE_VIEW,
          JMC_DOC.TABLE_VIEW,
          REPORT_DOC.TABLE_VIEW,
          INVOICE_DOC.TABLE_VIEW,
          PAYMENT_REQUEST_DOC.TABLE_VIEW,
          BANK_TRANSFER_DOC.TABLE_VIEW,
          BOOK_PAYMENT_DOC.TABLE_VIEW,
          GST.TABLE_VIEW,
          TDS.TABLE_VIEW,
        ]),
      },
      {
        route: ROUTES.SITE.PROJECT.CONTRACTOR_LEDGER,
        label: 'Contractor ledger',
        icon: this.icons.COMMON.BOOK,
        visible: this.appPermissionService.hasPermission(
          LEDGER.CONTRACTOR_VIEW
        ),
      },
      {
        route: ROUTES.SITE.PROJECT.VENDOR_LEDGER,
        label: 'Vendor ledger',
        icon: this.icons.COMMON.BOOK,
        visible: this.appPermissionService.hasPermission(LEDGER.VENDOR_VIEW),
      },
      {
        route: ROUTES.SITE.PROJECT.DAILY_PROGRESS,
        label: 'Daily Progress',
        icon: this.icons.COMMON.CALENDAR,
        visible: this.appPermissionService.hasPermission(DSR.TABLE_VIEW),
      },
      {
        route: ROUTES.SITE.PROJECT.ALLOCATION_HISTORY,
        label: 'Allocation history',
        icon: this.icons.COMMON.HISTORY,
        visible: this.appPermissionService.hasPermission(
          APP_PERMISSION.PROJECT.ALLOCATION_HISTORY_TABLE_VIEW
        ),
      },
    ];
  }

  private buildPageHeaderConfig(): IPageHeaderConfig {
    return {
      title: 'Project workspace',
      subtitle: 'Profitability, documents, daily site progress and ledgers',
      showFinancialYear: true,
      showHeaderButton: false,
    };
  }
}
