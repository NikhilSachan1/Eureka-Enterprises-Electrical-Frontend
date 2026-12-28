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
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TableLazyLoadEvent } from 'primeng/table';
import { finalize } from 'rxjs';
import { APP_CONFIG } from '@core/config';
import { FinancialYearService } from '@core/services/financial-year.service';
import { LoggerService } from '@core/services';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { SearchFilterComponent } from '@shared/components/search-filter/search-filter.component';
import { DocWorkspaceContextComponent } from '@features/site-management/doc-management/shared/components/doc-workspace-context/doc-workspace-context.component';
import {
  TableServerSideParamsBuilderService,
  TableService,
} from '@shared/services';
import { IEnhancedTable, ITableSearchFilterFormConfig } from '@shared/types';
import { TDS_LEDGER_SIDE_CONFIG } from '../../config/tds-ledger.config';
import { createTdsLedgerSearchFilterConfig } from '../../config/form/search-filter-tds-ledger.config';
import { createTdsLedgerTableEnhancedConfig } from '../../config/table/get-tds-ledger.config';
import { TdsLedgerService } from '../../services/tds-ledger.service';
import { EInvoiceLedgerSide } from '../../types/invoice-ledger.enum';
import {
  ITdsLedgerGetFormDto,
  ITdsLedgerGetResponseDto,
  ITdsLedgerTotalsDto,
} from '../../types/tds-ledger.dto';
import {
  buildTdsLedgerTableRow,
  buildTdsLedgerTotalFigures,
} from '../../utils/tds-ledger-row.util';

/**
 * TDS ledger of one side — contractor (SALE) or vendor (PURCHASE), picked by the route: every
 * TDS entry with its challan and 26Q / 26AS verification, and totals by status. No opening or
 * closing; the totals cover every matching entry, not just the visible page.
 */
@Component({
  selector: 'app-get-tds-ledger',
  imports: [
    SearchFilterComponent,
    DataTableComponent,
    DocWorkspaceContextComponent,
    CurrencyPipe,
    DatePipe,
  ],
  templateUrl: './get-tds-ledger.component.html',
  styleUrl: './get-tds-ledger.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetTdsLedgerComponent implements OnInit {
  private readonly logger = inject(LoggerService);
  private readonly financialYearService = inject(FinancialYearService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly dataTableService = inject(TableService);
  private readonly tableServerSideFilterAndSortService = inject(
    TableServerSideParamsBuilderService
  );
  private readonly tdsLedgerService = inject(TdsLedgerService);

  protected readonly currencyCode = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected readonly dateFormat = APP_CONFIG.DATE_FORMATS.DEFAULT;
  protected readonly sideConfig =
    TDS_LEDGER_SIDE_CONFIG[
      (this.route.snapshot.data['ledgerSide'] as EInvoiceLedgerSide) ??
        EInvoiceLedgerSide.CONTRACTOR
    ];
  protected readonly searchFilterConfig: ITableSearchFilterFormConfig =
    createTdsLedgerSearchFilterConfig(this.sideConfig);

  protected table!: IEnhancedTable;
  private tableFilterData!: TableLazyLoadEvent;

  private readonly totals = signal<ITdsLedgerTotalsDto | null>(null);
  protected readonly totalFigures = computed(() => {
    const totals = this.totals();
    return totals ? buildTdsLedgerTotalFigures(totals, this.sideConfig) : null;
  });

  ngOnInit(): void {
    this.table = this.dataTableService.createTable(
      createTdsLedgerTableEnhancedConfig(this.sideConfig)
    );
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadTdsLedger();
  }

  private loadTdsLedger(): void {
    const { table } = this;
    table.setLoading(true);

    this.tdsLedgerService
      .getTdsLedger(this.prepareParamData())
      .pipe(
        finalize(() => table.setLoading(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: ITdsLedgerGetResponseDto) => {
          table.setData(response.records.map(buildTdsLedgerTableRow));
          table.updateTableConfig({ totalRecords: response.totalRecords });
          this.totals.set(response.totals);
          this.logger.logUserAction('TDS ledger loaded successfully');
        },
        error: error => {
          table.setLoadError();
          this.totals.set(null);
          this.logger.logUserAction('Failed to load TDS ledger', error);
        },
      });
  }

  private prepareParamData(): ITdsLedgerGetFormDto {
    const base =
      this.tableServerSideFilterAndSortService.buildQueryParams<ITdsLedgerGetFormDto>(
        this.tableFilterData,
        this.table.getHeaders()
      );
    // The FY comes from the page header, not the filter bar (none when "All" is picked).
    return {
      ...base,
      partyType: this.sideConfig.side,
      financialYear: this.financialYearService.isAllFinancialYearsSelected()
        ? undefined
        : this.financialYearService.selectedFinancialYear(),
    };
  }
}
