import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  OnInit,
  signal,
  TemplateRef,
  viewChild,
  untracked,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { readDocTabSearch } from '@shared/constants';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { APP_CONFIG } from '@core/config';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { LoggerService } from '@core/services';
import {
  AppConfigurationService,
  ConfirmationDialogService,
  DrawerService,
  TableServerSideParamsBuilderService,
  TableService,
} from '@shared/services';
import {
  EButtonActionType,
  EDataType,
  IDataViewDetails,
  IDataViewDetailsWithEntity,
  IEnhancedTable,
  IPageHeaderConfig,
  ITableActionClickEvent,
} from '@shared/types';
import { TableLazyLoadEvent } from 'primeng/table';
import {
  INVOICE_ACTION_CONFIG_MAP,
  createInvoiceTableEnhancedConfig,
} from '../../config';
import { AuthService } from '@features/auth-management/services/auth.service';
import {
  IInvoiceGetBaseResponseDto,
  IInvoiceGetFormDto,
  IInvoiceGetResponseDto,
} from '../../types/invoice.dto';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, finalize, Subject, switchMap } from 'rxjs';
import { InvoiceService } from '../../services/invoice.service';
import { IInvoice } from '../../types/invoice.interface';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { SearchFilterComponent } from '@shared/components/search-filter/search-filter.component';
import {
  buildDocListSearchFilterConfig,
  DOC_APPROVAL_FILTER_FIELD_CONFIG,
  DOC_LIST_SEARCH_FIELD,
  DOC_LIST_SEARCH_FILTER_SCOPE,
} from '@features/site-management/doc-management/shared/config/doc-list-search-filter.config';
import { readDocListSearch } from '@features/site-management/doc-management/shared/utils/doc-list-search-filter.util';
import { createDocApprovalFilter } from '@features/site-management/doc-management/shared/utils/doc-approval-filter.util';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { COMMON_PAGE_HEADER_ACTIONS } from '@shared/config/common-page-header-actions.config';
import { GetInvoiceDetailComponent } from '../get-invoice-detail/get-invoice-detail.component';
import { getMappedValueFromArrayOfObjects } from '@shared/utility';
import { DocAmountComponent } from '@features/site-management/doc-management/shared/components/doc-amount/doc-amount.component';
import { InvoicePaymentSummaryComponent } from '@features/site-management/doc-management/shared/components/invoice-payment-summary/invoice-payment-summary.component';
import { DocReferenceComponent } from '@features/site-management/doc-management/shared/components/doc-reference/doc-reference.component';
import { UnlockRequestComponent } from '@features/site-management/doc-management/shared/components/unlock-request/unlock-request.component';
import { DocWorkspaceContextComponent } from '@features/site-management/doc-management/shared/components/doc-workspace-context/doc-workspace-context.component';
import { ProjectWorkspaceContextService } from '@features/site-management/project-management/services/project-workspace-context.service';
import type { IDocAmountSegment } from '@features/site-management/doc-management/shared/types/doc-amount.interface';

import { DocReferenceHierarchy } from '@features/site-management/doc-management/shared/utils/doc-reference-hierarchy.builder';
import {
  buildInvoiceBookedPaidSegments,
  buildInvoiceTaxGstAmountSegments,
} from '../../utils/invoice-table-row.util';

import { WorkspaceDocMetricsComponent } from '@features/site-management/doc-management/shared/components/workspace-doc-metrics/workspace-doc-metrics.component';
import { formatDocParties } from '@features/site-management/doc-management/shared/utils/doc-party-name.util';

@Component({
  selector: 'app-get-invoice',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SearchFilterComponent,
    WorkspaceDocMetricsComponent,
    PageHeaderComponent,
    DataTableComponent,
    UnlockRequestComponent,
    DocAmountComponent,
    InvoicePaymentSummaryComponent,
    DocReferenceComponent,
    DocWorkspaceContextComponent,
  ],
  templateUrl: './get-invoice.component.html',
  styleUrl: './get-invoice.component.scss',
})
export class GetInvoiceComponent implements OnInit {
  protected readonly APP_CONFIG = APP_CONFIG;

  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dataTableService = inject(TableService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly drawerService = inject(DrawerService);
  private readonly tableServerSideFilterAndSortService = inject(
    TableServerSideParamsBuilderService
  );
  private readonly invoiceService = inject(InvoiceService);
  private readonly route = inject(ActivatedRoute);
  private readonly appConfigurationService = inject(AppConfigurationService);
  private readonly authService = inject(AuthService);
  private readonly workspaceContext = inject(ProjectWorkspaceContextService);

  protected readonly docRouteContext = signal<EDocContext | undefined>(
    undefined
  );
  protected readonly searchTerm = signal<string>('');
  /** The list's own approval status filter; its tiles in the metrics filter it too. */
  protected readonly approvalFilter = createDocApprovalFilter();
  /** Search box + approval status, in the list's own search & filter bar. */
  protected readonly listFilterConfig = buildDocListSearchFilterConfig(
    'Search by Invoice, JMC or PO Number',
    [DOC_APPROVAL_FILTER_FIELD_CONFIG]
  );
  protected readonly listFilterScope = DOC_LIST_SEARCH_FILTER_SCOPE;
  /** Opened from a document chain link: that document in the search box. */
  protected readonly listFilterPrefill = computed(
    (): Record<string, unknown> =>
      this.searchTerm() ? { [DOC_LIST_SEARCH_FIELD]: this.searchTerm() } : {}
  );
  protected readonly isSalesContext = computed(
    () => this.docRouteContext() === EDocContext.SALES
  );

  protected readonly pageHeaderConfig = computed(
    (): IPageHeaderConfig => this.getPageHeaderConfig()
  );

  protected table!: IEnhancedTable;
  protected tableFilterData!: TableLazyLoadEvent;
  private readonly loadTrigger$ = new Subject<void>();
  private readonly invoiceDialogAmountsTpl = viewChild<TemplateRef<unknown>>(
    'invoiceDialogAmounts'
  );

  constructor() {
    effect(() => {
      this.workspaceContext.filterSubmitVersion();
      // Untracked: the load reads and writes table signals, and tracking them made every
      // response re-run this effect (an endless request loop after a filter search).
      if (this.tableFilterData) {
        untracked(() => this.loadInvoiceList());
      }
    });
  }

  ngOnInit(): void {
    const tabSearch = readDocTabSearch(this.route.snapshot.queryParamMap);
    if (tabSearch) {
      this.searchTerm.set(tabSearch);
    }

    const docContext = this.route.parent?.snapshot.data[
      'docContext'
    ] as EDocContext;
    this.docRouteContext.set(docContext);
    const loggedInUserId = this.authService.getCurrentUser()?.userId;
    this.table = this.dataTableService.createTable(
      createInvoiceTableEnhancedConfig(loggedInUserId)
    );

    this.loadTrigger$
      .pipe(
        switchMap(() => {
          this.table.setLoading(true);
          return this.invoiceService
            .getInvoiceList(this.prepareParamData())
            .pipe(
              finalize(() => this.table.setLoading(false)),
              catchError(error => {
                this.table.setLoadError();
                this.logger.logUserAction(
                  'Failed to load invoice records',
                  error
                );
                return EMPTY;
              })
            );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IInvoiceGetResponseDto) => {
          const { records, totalRecords } = response;
          this.appConfigurationService.runAfterTouchedConfiguration(
            () => this.mapTableData(records),
            mappedData => this.table.setData(mappedData)
          );
          this.table.updateTableConfig({ totalRecords });
          this.logger.logUserAction('Invoice records loaded successfully');
        },
      });
  }

  protected docInvoiceTaxGstSegments(row: IInvoice): IDocAmountSegment[] {
    return buildInvoiceTaxGstAmountSegments({
      invoiceNumber: row.originalRawData.invoiceNumber,
      taxableAmount: row.taxableAmount,
      tdsAmount: row.tdsAmount,
      tdsPercentage: row.tdsPercentage,
      gstAmount: row.gstAmount,
      gstPercentage: row.gstPercentage,
      totalAmount: row.totalAmount,
      isGstHold: row.isGstHold,
      gstStatus: row.originalRawData.gstStatus,
      isSales: this.docRouteContext() === EDocContext.SALES,
    });
  }

  protected docInvoiceBookedPaidSegments(row: IInvoice): IDocAmountSegment[] {
    return buildInvoiceBookedPaidSegments(
      row.originalRawData,
      this.docRouteContext() === EDocContext.SALES
    );
  }

  private loadInvoiceList(): void {
    this.loadTrigger$.next();
  }

  private prepareParamData(): IInvoiceGetFormDto {
    const base =
      this.tableServerSideFilterAndSortService.buildQueryParams<IInvoiceGetFormDto>(
        this.tableFilterData,
        this.table.getHeaders()
      );

    const docType = this.docRouteContext();
    const { search: workspaceSearch, ...workspaceFilters } =
      this.workspaceContext.filters();

    return {
      ...workspaceFilters,
      ...this.approvalFilter.params(),
      ...base,
      ...(docType ? { docType } : {}),
      ...(workspaceSearch ? { poNumber: workspaceSearch } : {}),
      ...(this.searchTerm() ? { search: this.searchTerm() } : {}),
    };
  }

  /** Search & filter bar applied (or reset, with no values): load the list for it. */
  protected onListFilterSubmit(values: Record<string, unknown>): void {
    this.searchTerm.set(readDocListSearch(values));
    this.approvalFilter.apply(values);
    this.loadInvoiceList();
  }

  private mapTableData(response: IInvoiceGetBaseResponseDto[]): IInvoice[] {
    return response.map((record: IInvoiceGetBaseResponseDto) => {
      return {
        id: record.id,
        docWorkspaceContext: {
          companyName: record.site.company.name,
          partyName: formatDocParties(record.contractor, record.vendor),
          projectName: record.site.name,
          siteLocationSubtitle: `${record.site.city}, ${record.site.state}`,
        },
        invoiceDate: record.invoiceDate,
        invoiceNumber: record.invoiceNumber ?? 'No Invoice',
        taxableAmount: record.taxableAmount,
        tdsAmount: record.tdsAmount,
        tdsPercentage: `(${record.tdsPercentage}%)`,
        gstPercentage: `(${record.gstPercentage}%)`,
        gstAmount: record.gstAmount,
        isGstHold: record.isGstHold,
        partyType: record.partyType,
        totalAmount: record.totalAmount,
        bookedTotal: record.bookedTotal,
        paidTotal: record.paidTotal,
        advanceSettledAmount: record.advanceSettledAmount,
        jmc: record.jmc,
        fileKey: record.fileKey,
        fileKeys: record.fileKey ? [record.fileKey] : [],
        approvalStatus: getMappedValueFromArrayOfObjects(
          this.appConfigurationService.projectDocumentApprovalStatuses(),
          record.approvalStatus
        ),
        isLocked: record.isLocked,
        unlockRequestedAt: record.unlockRequestedAt,
        unlockRequestedByUser: record.unlockRequestedByUser,
        unlockReason: record.unlockReason,
        contractor: record.contractor,
        documentReferenceHierarchy:
          DocReferenceHierarchy.forInvoiceOrJmcParentRow({
            poNumber: record.jmc.po.poNumber,
            jmcNumber: record.jmc.jmcNumber,
          }),
        originalRawData: record,
      } satisfies IInvoice;
    });
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadInvoiceList();
  }

  protected onHeaderButtonClick(actionName: string): void {
    if (actionName === 'addInvoice') {
      this.openAddInvoiceDialog();
    }
  }

  private openAddInvoiceDialog(): void {
    this.confirmationDialogService.showConfirmationDialog(
      EButtonActionType.ADD,
      INVOICE_ACTION_CONFIG_MAP[EButtonActionType.ADD],
      null,
      false,
      false,
      {
        docContext: this.docRouteContext(),
        projectName: this.workspaceContext.activeProjectId(),
        onSuccess: () => {
          this.loadInvoiceList();
        },
      }
    );
  }

  protected handleInvoiceTableActionClick(
    event: ITableActionClickEvent<IInvoiceGetBaseResponseDto>
  ): void {
    const { actionType, selectedRows } = event;
    const [selectedFirstRow] = selectedRows;

    if (actionType === EButtonActionType.VIEW) {
      this.showInvoiceDetailsDrawer(selectedFirstRow);
      return;
    }

    const dynamicComponentInputs: Record<string, unknown> = {
      selectedRecord: selectedRows,
      onSuccess: () => {
        this.loadInvoiceList();
      },
    };

    const showRecordSummary = actionType !== EButtonActionType.EDIT;
    const recordDetail = showRecordSummary
      ? this.prepareInvoiceRecordDetail(selectedFirstRow)
      : null;
    const detailTpl = this.invoiceDialogAmountsTpl();

    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      {
        ...INVOICE_ACTION_CONFIG_MAP[actionType],
        ...(detailTpl && showRecordSummary
          ? {
              detailViewCustomTemplates: {
                invoiceDialogAmounts: detailTpl,
              },
            }
          : {}),
      },
      recordDetail,
      false,
      showRecordSummary,
      dynamicComponentInputs
    );
  }

  protected docInvoiceDialogAmountSegments(value: {
    invoiceNumber: string | null;
    taxableAmount: string;
    tdsAmount: string;
    tdsPercentage: string | number;
    gstAmount: string;
    gstPercentage: string | number;
    totalAmount: string;
    isGstHold?: boolean | null;
    gstStatus?: IInvoiceGetBaseResponseDto['gstStatus'];
    isSales?: boolean;
  }): IDocAmountSegment[] {
    return buildInvoiceTaxGstAmountSegments(value);
  }

  private prepareInvoiceRecordDetail(
    selectedRow: IInvoiceGetBaseResponseDto
  ): IDataViewDetailsWithEntity {
    const entryData: IDataViewDetails['entryData'] = [
      {
        label: 'Invoice Date',
        value: selectedRow.invoiceDate,
        type: EDataType.DATE,
        format: APP_CONFIG.DATE_FORMATS.DEFAULT,
      },
      {
        label: 'Invoice amounts',
        value: {
          invoiceNumber: selectedRow.invoiceNumber,
          taxableAmount: selectedRow.taxableAmount,
          tdsAmount: selectedRow.tdsAmount,
          tdsPercentage: selectedRow.tdsPercentage,
          gstAmount: selectedRow.gstAmount,
          gstPercentage: selectedRow.gstPercentage,
          isGstHold: selectedRow.isGstHold,
          gstStatus: selectedRow.gstStatus,
          isSales: selectedRow.partyType === EDocContext.SALES,
          totalAmount: selectedRow.totalAmount,
        },
        customTemplateKey: 'invoiceDialogAmounts',
      },
      {
        label: 'Attachment(s)',
        value: selectedRow.fileKey ? [selectedRow.fileKey] : [],
        type: EDataType.ATTACHMENTS,
      },
    ];
    return {
      details: [
        {
          status: {
            entryType: selectedRow.partyType,
            approvalStatus: selectedRow.approvalStatus,
          },
          entryData,
        },
      ],
      entity: {
        name: formatDocParties(selectedRow.contractor, selectedRow.vendor),
        subtitle: selectedRow.invoiceNumber ?? 'No Invoice',
      },
    };
  }

  private showInvoiceDetailsDrawer(rowData: IInvoiceGetBaseResponseDto): void {
    this.logger.logUserAction('Opening Invoice details drawer', rowData);

    this.drawerService.showDrawer(GetInvoiceDetailComponent, {
      header: `Invoice Details`,
      subtitle: `Detailed view of Invoice`,
      componentData: {
        invoice: rowData,
      },
    });
  }

  private getPageHeaderConfig(): IPageHeaderConfig {
    return {
      title: '',
      subtitle: '',
      showHeaderButton: true,
      showGoBackButton: false,
      showNotificationBell: false,
      embedded: true,
      headerButtonConfig: [
        {
          ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_1,
          label: 'Add Invoice',
          showInEmptyState: true,
          actionName: 'addInvoice',
          permission: [APP_PERMISSION.INVOICE_DOC.ADD],
        },
      ],
    };
  }
}
