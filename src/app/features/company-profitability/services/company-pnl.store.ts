import { computed, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { APP_PERMISSION } from '@core/constants';
import { AppPermissionService } from '@core/services';
import { FinancialYearService } from '@core/services/financial-year.service';
import { RouterNavigationService } from '@shared/services';
import { catchError, of, switchMap } from 'rxjs';
import { PROJECT_PROFITABILITY_ROUTE } from '../config/company-profitability.config';
import { ICompanyProfitabilityGetResponseDto } from '../types/company-profitability.dto';
import { monthKey, monthOptions } from '../utility/company-pnl-months.util';
import { buildCompanyPnlView } from '../utility/company-pnl-view.util';
import { CompanyProfitabilityService } from './company-profitability.service';

/** Company figures of the year and month picked; one for the page, one for the dashboard. */
@Injectable()
export class CompanyPnlStore {
  private readonly companyProfitabilityService = inject(
    CompanyProfitabilityService
  );
  private readonly financialYearService = inject(FinancialYearService);
  private readonly routerNavigationService = inject(RouterNavigationService);

  /** One year always: the current one when "All" is picked on another page. */
  private readonly range = computed(
    () =>
      this.financialYearService.selectedFinancialYearRange() ??
      this.financialYearService.currentFinancialYearRange()
  );
  private readonly report = signal<ICompanyProfitabilityGetResponseDto | null>(
    null
  );
  readonly isLoading = signal(true);
  /** YYYY-MM; empty = every month of the year. */
  readonly pickedMonth = signal('');
  readonly months = computed(() =>
    monthOptions(this.report()?.rows ?? [], this.range())
  );
  readonly view = computed(() => {
    const report = this.report();
    return report
      ? buildCompanyPnlView(report, this.range(), this.pickedMonth())
      : null;
  });
  /** "Full year", "Nov 2026". */
  readonly period = computed(
    () =>
      this.months().find(month => month.key === this.pickedMonth())?.label ?? ''
  );
  readonly canOpenProject = inject(AppPermissionService).hasPermission(
    APP_PERMISSION.PROJECT.PROFITABILITY
  );

  constructor() {
    toObservable(this.range)
      .pipe(
        // A later year drops the answer of the one before.
        switchMap((range, index) => {
          this.isLoading.set(true);
          this.report.set(null);
          if (index > 0) {
            this.pickedMonth.set('');
          }
          return this.companyProfitabilityService
            .getCompanyProfitability({
              fromMonth: monthKey(range.startDate),
              toMonth: monthKey(range.endDate),
            })
            .pipe(catchError(() => of(null)));
        }),
        takeUntilDestroyed()
      )
      .subscribe(report => {
        this.report.set(report);
        this.isLoading.set(false);
      });
  }

  /** Opens on this month, if it is one of the year. */
  startWith(month: string | null): void {
    if (this.months().some(option => option.key === month)) {
      this.pickedMonth.set(month ?? '');
    }
  }

  openProject(projectId: string): void {
    void this.routerNavigationService.navigateWithQueryParams(
      PROJECT_PROFITABILITY_ROUTE,
      { projectId }
    );
  }
}
