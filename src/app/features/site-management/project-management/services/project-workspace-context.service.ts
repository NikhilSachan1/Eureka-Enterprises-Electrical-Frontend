import {
  computed,
  effect,
  inject,
  Injectable,
  signal,
  untracked,
} from '@angular/core';
import { FinancialYearService } from '@core/services/financial-year.service';
import { IMetricFilterTarget } from '@shared/types';
import { clampDateRangeToFinancialYear } from '@shared/utility/financial-year.util';
import { IProjectOverviewGetResponseDto } from '../types/project.dto';
import { IProjectWorkspaceSearchFilterFormDto } from '../types/project.interface';

@Injectable()
export class ProjectWorkspaceContextService {
  private readonly financialYearService = inject(FinancialYearService);

  private readonly filtersSignal = signal<IProjectWorkspaceSearchFilterFormDto>(
    {}
  );
  private readonly filterSubmitVersionSignal = signal(0);
  private readonly projectOverviewSignal =
    signal<IProjectOverviewGetResponseDto | null>(null);
  private readonly overviewSiteIdSignal = signal<string | undefined>(undefined);
  private readonly projectOverviewLoadingSignal = signal(false);
  private readonly activeProjectIdSignal = signal<string | undefined>(
    undefined
  );

  /** The filter bar's values as the user applied them (for refilling the bar). */
  readonly rawFilters = this.filtersSignal.asReadonly();

  /**
   * What the tabs load with: the applied filters, with the date range kept inside the FY
   * picked in the page header (the whole FY when no range is applied).
   */
  readonly filters = computed<IProjectWorkspaceSearchFilterFormDto>(() => ({
    ...this.filtersSignal(),
    dateRange: clampDateRangeToFinancialYear(
      this.filtersSignal().dateRange,
      this.financialYearService.selectedFinancialYearRange()
    ),
  }));
  readonly filterSubmitVersion = this.filterSubmitVersionSignal.asReadonly();
  readonly projectOverview = this.projectOverviewSignal.asReadonly();
  /** The chosen project's overview is being fetched. */
  readonly projectOverviewLoading =
    this.projectOverviewLoadingSignal.asReadonly();
  readonly overviewSiteId = this.overviewSiteIdSignal.asReadonly();
  readonly activeProjectId = this.activeProjectIdSignal.asReadonly();

  readonly selectedProjectId = signal<string | undefined>(undefined);

  /** The workspace filter bar; metrics in the tabs filter through it. */
  private readonly metricFilterTargetSignal =
    signal<IMetricFilterTarget | null>(null);
  readonly metricFilterTarget = this.metricFilterTargetSignal.asReadonly();

  private loadedFinancialYear =
    this.financialYearService.selectedFinancialYear();

  constructor() {
    // Another FY picked in the page header: the tabs load again.
    effect(() => {
      const financialYear = this.financialYearService.selectedFinancialYear();
      untracked(() => {
        if (financialYear === this.loadedFinancialYear) {
          return;
        }
        this.loadedFinancialYear = financialYear;
        this.filterSubmitVersionSignal.update(version => version + 1);
      });
    });
  }

  setMetricFilterTarget(target: IMetricFilterTarget | null): void {
    this.metricFilterTargetSignal.set(target);
  }

  setProjectOverviewLoading(loading: boolean): void {
    this.projectOverviewLoadingSignal.set(loading);
  }

  setActiveProjectId(projectId: string | undefined): void {
    this.activeProjectIdSignal.set(projectId);
  }

  applyFilters(
    filters: IProjectWorkspaceSearchFilterFormDto,
    options?: { notifyTabs?: boolean }
  ): void {
    this.filtersSignal.set({ ...filters });
    this.selectedProjectId.set(filters.projectName);
    if (options?.notifyTabs !== false) {
      this.filterSubmitVersionSignal.update(version => version + 1);
    }
  }

  resetFilters(): void {
    this.filtersSignal.set({});
    this.selectedProjectId.set(undefined);
    this.activeProjectIdSignal.set(undefined);
    this.projectOverviewSignal.set(null);
    this.overviewSiteIdSignal.set(undefined);
    this.filterSubmitVersionSignal.update(version => version + 1);
  }

  setProjectOverview(
    overview: IProjectOverviewGetResponseDto | null,
    siteId?: string
  ): void {
    this.projectOverviewSignal.set(overview);
    this.overviewSiteIdSignal.set(overview ? siteId : undefined);
  }
}
