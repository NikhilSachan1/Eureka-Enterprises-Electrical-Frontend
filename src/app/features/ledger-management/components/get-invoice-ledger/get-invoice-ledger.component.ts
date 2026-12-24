import { FinancialYearService } from '@core/services/financial-year.service';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  OnInit,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CurrencyPipe, DatePipe, NgTemplateOutlet } from '@angular/common';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { TableLazyLoadEvent } from 'primeng/table';
import { filter, finalize, forkJoin } from 'rxjs';
import { APP_CONFIG } from '@core/config';
import { AppPermissionService, LoggerService } from '@core/services';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { InvoiceLedgerSummaryComponent } from '../invoice-ledger-summary/invoice-ledger-summary.component';
import { InvoiceLedgerBalanceComponent } from '../invoice-ledger-balance/invoice-ledger-balance.component';
import { buildInvoiceLedgerBalanceView } from '../../utils/invoice-ledger-balance.util';
import { ProjectWorkspaceContextService } from '@features/site-management/project-management/services/project-workspace-context.service';
import { DocWorkspaceContextComponent } from '@features/site-management/doc-management/shared/components/doc-workspace-context/doc-workspace-context.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { SearchFilterComponent } from '@shared/components/search-filter/search-filter.component';
import { NavTabsComponent } from '@shared/components/nav-tabs/nav-tabs.component';
import {
  GalleryService,
  LoadingService,
  TableServerSideParamsBuilderService,
  TableService,
} from '@shared/services';
import {
  IEnhancedTable,
  IPageHeaderConfig,
  ITableSearchFilterFormConfig,
} from '@shared/types';
import {
  buildInvoiceLedgerSummaryView,
  createInvoiceLedgerExportButtonConfigs,
  createInvoiceLedgerPageHeaderConfig,
  createInvoiceLedgerSearchFilterConfig,
  INVOICE_LEDGER_EXPORT_LOADING,
  INVOICE_LEDGER_TABLE_BAR,
  createInvoiceLedgerTableEnhancedConfig,
  INVOICE_LEDGER_AMOUNT_TONES,
  INVOICE_LEDGER_SIDE_CONFIG,
  createInvoiceLedgerStatementTableEnhancedConfig,
  INVOICE_LEDGER_STATEMENT_BAR,
  INVOICE_LEDGER_VIEW_TABS,
  INVOICE_LEDGER_WORKSPACE_HIDDEN_FILTER_FIELDS,
} from '../../config';
import { InvoiceLedgerService } from '../../services/invoice-ledger.service';
import {
  IInvoiceLedgerGetFormDto,
  IInvoiceLedgerBalanceDto,
  IInvoiceLedgerGetResponseDto,
  IInvoiceLedgerRecordDto,
  IInvoiceLedgerStatementResponseDto,
} from '../../types/invoice-ledger.dto';
import {
  EInvoiceLedgerExportFormat,
  EInvoiceLedgerSide,
  EInvoiceLedgerView,
} from '../../types/invoice-ledger.enum';
import {
  IInvoiceLedgerSummarySource,
  IInvoiceLedgerTableRow,
} from '../../types/invoice-ledger.interface';
import { buildLedgerTableRow } from '../../utils/invoice-ledger-row.util';
import { buildLedgerStatementRows } from '../../utils/invoice-ledger-statement-row.util';
import {
  ledgerExportFileName,
  saveLedgerExport,
} from '../../utils/invoice-ledger-export.util';

/**
 * Ledger for one side — contractor (SALE) or vendor (PURCHASE), picked by the route — read
 * invoice-wise or as the party's account statement (Marg / Tally style); both use the same
 * filters. The summary covers every invoice matching the filters, not just the visible page.
 */
@Component({
  selector: 'app-get-invoice-ledger',
  imports: [
    PageHeaderComponent,
    SearchFilterComponent,
    NavTabsComponent,
    ButtonComponent,
    InvoiceLedgerSummaryComponent,
    InvoiceLedgerBalanceComponent,
    DataTableComponent,
    DocWorkspaceContextComponent,
    CurrencyPipe,
    DatePipe,
    NgTemplateOutlet,
  ],
  templateUrl: './get-invoice-ledger.component.html',
  styleUrl: './get-invoice-ledger.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetInvoiceLedgerComponent implements OnInit {
  private readonly logger = inject(LoggerService);
  private readonly financialYearService = inject(FinancialYearService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dataTableService = inject(TableService);
  private readonly tableServerSideFilterAndSortService = inject(
    TableServerSideParamsBuilderService
  );
  private readonly invoiceLedgerService = inject(InvoiceLedgerService);
  private readonly loadingService = inject(LoadingService);
  private readonly galleryService = inject(GalleryService);
  private readonly appPermissionService = inject(AppPermissionService);
  /** Set only inside the project workspace's Ledger tab, which provides it. */
  private readonly workspaceContext = inject(ProjectWorkspaceContextService, {
    optional: true,
  });
  /**
   * In the workspace the project comes from the workspace filter bar (and the FY from its
   * header), so the page header and the project / company filters are left out here.
   */
  protected readonly isInWorkspace = !!this.workspaceContext;
  private loadedWorkspaceProjectId = this.workspaceContext?.selectedProjectId();

  protected readonly currencyCode = APP_CONFIG.CURRENCY_CONFIG.DEFAULT;
  protected readonly dateFormat = APP_CONFIG.DATE_FORMATS.DEFAULT;
  protected readonly amountTones = INVOICE_LEDGER_AMOUNT_TONES;
  protected readonly sideConfig =
    INVOICE_LEDGER_SIDE_CONFIG[
      (this.route.snapshot.data['ledgerSide'] as EInvoiceLedgerSide) ??
        EInvoiceLedgerSide.CONTRACTOR
    ];

  private readonly dataTable = viewChild<DataTableComponent>('dataTable');
  private invoiceTable!: IEnhancedTable;
  private statementTable!: IEnhancedTable;
  protected tableFilterData!: TableLazyLoadEvent;

  /**
   * Invoice-wise or account statement, from the active child route (…/invoices, …/statement);
   * one table on the page, its columns follow the view.
   */
  protected readonly view = signal(EInvoiceLedgerView.INVOICES);
  protected readonly EInvoiceLedgerView = EInvoiceLedgerView;
  protected readonly viewTabs = INVOICE_LEDGER_VIEW_TABS;
  protected readonly statementBar = INVOICE_LEDGER_STATEMENT_BAR;
  /** Vouchers in the account for the filters; null until the statement is loaded. */
  protected readonly statementCount = signal<number | null>(null);

  protected get table(): IEnhancedTable {
    return this.view() === EInvoiceLedgerView.STATEMENT
      ? this.statementTable
      : this.invoiceTable;
  }
  protected readonly searchFilterConfig: ITableSearchFilterFormConfig =
    createInvoiceLedgerSearchFilterConfig(this.sideConfig);
  /** Filter fields shown; undefined shows all (the standalone ledger). */
  protected readonly visibleFilterFieldNames: string[] | undefined = this
    .isInWorkspace
    ? Object.keys(this.searchFilterConfig.fields).filter(
        fieldName =>
          !INVOICE_LEDGER_WORKSPACE_HIDDEN_FILTER_FIELDS.includes(fieldName)
      )
    : undefined;

  private readonly summarySource = signal<IInvoiceLedgerSummarySource | null>(
    null
  );

  /** Charts and headline figures above the table; covers every matching invoice. */
  protected readonly summaryView = computed(() => {
    const source = this.summarySource();
    return source
      ? buildInvoiceLedgerSummaryView(
          source.totals,
          source.insights,
          this.sideConfig,
          source.balance
        )
      : null;
  });

  /** Opening / billed / paid / closing — party, company, project and period only. */
  private readonly balance = signal<IInvoiceLedgerBalanceDto | null>(null);
  protected readonly balanceView = computed(() => {
    const balance = this.balance();
    return balance
      ? buildInvoiceLedgerBalanceView(balance, this.sideConfig)
      : null;
  });

  protected readonly tableBar = INVOICE_LEDGER_TABLE_BAR;
  protected readonly pageHeaderConfig: IPageHeaderConfig =
    createInvoiceLedgerPageHeaderConfig(this.sideConfig);

  /** How many invoices the filters match, i.e. what an export will hold; null until loaded. */
  protected readonly matchingCount = computed(
    () => this.summarySource()?.totalRecords ?? null
  );

  /** Export has its own permission per side; without it the export bar is not shown. */
  protected readonly canExport = this.appPermissionService.hasPermission(
    this.sideConfig.exportPermission
  );

  /**
   * PDF and interactive file of the open view; offered once the filters match at least one
   * invoice (invoice-wise) or the account has at least one entry (statement).
   */
  protected readonly exportButtons = computed(() => {
    const view = this.view();
    const count =
      view === EInvoiceLedgerView.STATEMENT
        ? this.statementCount()
        : this.matchingCount();
    return createInvoiceLedgerExportButtonConfigs((count ?? 0) > 0, view);
  });

  /**
   * Same filters as the table, everything that matches (not just this page): every invoice, or
   * every account statement entry oldest first. The file comes straight back from the API: the
   * PDF opens in the viewer, the interactive file is saved to downloads.
   */
  protected exportLedger(format: EInvoiceLedgerExportFormat): void {
    const view = this.view();
    this.loadingService.show(INVOICE_LEDGER_EXPORT_LOADING[view][format]);

    this.invoiceLedgerService
      .exportInvoiceLedger(this.prepareParamData(), format, view)
      .pipe(
        finalize(() => this.loadingService.hide()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (blob: Blob) => {
          const fileName = ledgerExportFileName(
            this.sideConfig.partyLabel,
            format,
            view
          );
          if (format === EInvoiceLedgerExportFormat.INTERACTIVE) {
            saveLedgerExport(blob, fileName);
          } else {
            this.galleryService.show([
              { mediaKey: fileName, actualMediaUrl: URL.createObjectURL(blob) },
            ]);
          }
          this.logger.logUserAction('Invoice ledger exported', {
            side: this.sideConfig.side,
            format,
            view,
          });
        },
        error: error => {
          // ApiService already shows the reason (e.g. no invoices, too many to export).
          this.logger.logUserAction('Failed to export invoice ledger', error);
        },
      });
  }

  constructor() {
    // Another project picked in the workspace filter bar: load again from page 1. An FY change
    // is left to the table, which already reloads on it.
    effect(() => {
      const projectId = this.workspaceContext?.selectedProjectId();
      untracked(() => {
        if (projectId === this.loadedWorkspaceProjectId) {
          return;
        }
        this.loadedWorkspaceProjectId = projectId;
        if (!this.tableFilterData) {
          return;
        }
        this.tableFilterData = { ...this.tableFilterData, first: 0 };
        const dt = this.dataTable()?.dt();
        if (dt) {
          dt.first = 0;
        }
        this.loadCurrentView();
      });
    });
  }

  ngOnInit(): void {
    this.invoiceTable = this.dataTableService.createTable(
      createInvoiceLedgerTableEnhancedConfig(this.sideConfig)
    );
    this.statementTable = this.dataTableService.createTable(
      createInvoiceLedgerStatementTableEnhancedConfig(this.sideConfig)
    );

    // The tab is a child route; this page stays (filters and all) while it changes.
    this.view.set(this.viewFromRoute());
    this.router.events
      .pipe(
        filter(
          (event): event is NavigationEnd => event instanceof NavigationEnd
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => this.switchView(this.viewFromRoute()));
  }

  private viewFromRoute(): EInvoiceLedgerView {
    return (
      (this.route.firstChild?.snapshot.data['ledgerView'] as
        | EInvoiceLedgerView
        | undefined) ?? EInvoiceLedgerView.INVOICES
    );
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadCurrentView();
  }

  /** Switches between invoice-wise and the account statement, keeping the filters, from page 1. */
  private switchView(view: EInvoiceLedgerView): void {
    if (view === this.view()) {
      return;
    }
    this.view.set(view);
    // Before the table's first load there is nothing to reload; it loads this view itself.
    if (!this.tableFilterData) {
      return;
    }
    this.tableFilterData = { ...this.tableFilterData, first: 0 };
    const dt = this.dataTable()?.dt();
    if (dt) {
      dt.first = 0;
    }
    this.loadCurrentView();
    this.logger.logUserAction('Invoice ledger view changed', { view });
  }

  private loadCurrentView(): void {
    if (this.view() === EInvoiceLedgerView.STATEMENT) {
      this.loadStatement();
    } else {
      this.loadInvoiceLedger();
    }
  }

  /**
   * The account statement page, plus the invoice ledger's first row only so the balance strip
   * and summary above stay in step with the filters.
   */
  private loadStatement(): void {
    const table = this.statementTable;
    table.setLoading(true);
    const paramData = this.prepareParamData();
    const firstIndex = this.tableFilterData?.first ?? 0;

    forkJoin({
      statement: this.invoiceLedgerService.getInvoiceLedgerStatement(paramData),
      ledger: this.invoiceLedgerService.getInvoiceLedger({
        ...paramData,
        page: 1,
        pageSize: 1,
      }),
    })
      .pipe(
        finalize(() => table.setLoading(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: ({
          statement,
          ledger,
        }: {
          statement: IInvoiceLedgerStatementResponseDto;
          ledger: IInvoiceLedgerGetResponseDto;
        }) => {
          table.setData(
            buildLedgerStatementRows(statement, this.sideConfig, firstIndex)
          );
          table.updateTableConfig({ totalRecords: statement.totalRecords });
          this.statementCount.set(statement.totalRecords);
          const { totals, insights, totalRecords, balance } = ledger;
          this.summarySource.set({ totals, insights, totalRecords, balance });
          this.balance.set(balance ?? null);
          this.logger.logUserAction('Invoice ledger statement loaded');
        },
        error: error => {
          table.setLoadError();
          this.statementCount.set(null);
          this.logger.logUserAction(
            'Failed to load invoice ledger statement',
            error
          );
        },
      });
  }

  private loadInvoiceLedger(): void {
    const table = this.invoiceTable;
    table.setLoading(true);
    const paramData = this.prepareParamData();

    this.invoiceLedgerService
      .getInvoiceLedger(paramData)
      .pipe(
        finalize(() => table.setLoading(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IInvoiceLedgerGetResponseDto) => {
          const { records, totals, insights, totalRecords, balance } = response;

          table.setData(this.mapTableData(records));
          table.updateTableConfig({ totalRecords });
          // Payment status and search only narrow the rows; the closing balance stays the whole
          // account, so the outstanding is bridged to it only when nothing narrows the rows.
          const isNarrowed =
            !!paramData.paymentStatus?.length || !!paramData.search?.trim();
          this.summarySource.set({
            totals,
            insights,
            totalRecords,
            balance: isNarrowed ? undefined : balance,
          });
          this.balance.set(balance ?? null);
          this.logger.logUserAction('Invoice ledger loaded successfully');
        },
        error: error => {
          table.setLoadError();
          this.summarySource.set(null);
          this.balance.set(null);
          this.logger.logUserAction('Failed to load invoice ledger', error);
        },
      });
  }

  private prepareParamData(): IInvoiceLedgerGetFormDto {
    const base =
      this.tableServerSideFilterAndSortService.buildQueryParams<IInvoiceLedgerGetFormDto>(
        this.tableFilterData,
        this.table.getHeaders()
      );
    // The FY comes from the page header, not the filter bar (none when "All" is picked).
    const workspaceProjectId = this.workspaceContext?.selectedProjectId();
    return {
      ...base,
      ...(this.isInWorkspace
        ? { projectName: workspaceProjectId ? [workspaceProjectId] : undefined }
        : {}),
      partyType: this.sideConfig.side,
      financialYear: this.financialYearService.isAllFinancialYearsSelected()
        ? undefined
        : this.financialYearService.selectedFinancialYear(),
    };
  }

  private mapTableData(
    records: IInvoiceLedgerRecordDto[]
  ): IInvoiceLedgerTableRow[] {
    return records.map(record => buildLedgerTableRow(record, this.sideConfig));
  }
}
