import { formatDate, NgTemplateOutlet } from '@angular/common';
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
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { APP_CONFIG } from '@core/config';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { LoggerService } from '@core/services';
import {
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
import { PAYMENT_REQUEST_ACTION_CONFIG_MAP } from '../../config/dialog/get-payment-request.config';
import { createPaymentRequestTableEnhancedConfig } from '../../config/table/get-payment-request.config';
import {
  IPaymentRequestGetBaseResponseDto,
  IPaymentRequestGetFormDto,
  IPaymentRequestGetResponseDto,
} from '../../types/payment-request.dto';
import { IPaymentRequest } from '../../types/payment-request.interface';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, finalize, Subject, switchMap } from 'rxjs';
import { PaymentRequestService } from '../../services/payment-request.service';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { WorkspaceDocMetricsComponent } from '@features/site-management/doc-management/shared/components/workspace-doc-metrics/workspace-doc-metrics.component';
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
import { GetPaymentRequestDetailComponent } from '../get-payment-request-detail/get-payment-request-detail.component';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { DocWorkspaceContextComponent } from '@features/site-management/doc-management/shared/components/doc-workspace-context/doc-workspace-context.component';
import { DocAmountComponent } from '@features/site-management/doc-management/shared/components/doc-amount/doc-amount.component';
import type { IDocAmountSegment } from '@features/site-management/doc-management/shared/types/doc-amount.interface';
import { ProjectWorkspaceContextService } from '@features/site-management/project-management/services/project-workspace-context.service';
import {
  buildPaymentRequestInvoiceDoc,
  buildPaymentRequestPoDoc,
} from '../../utils/payment-request-table-row.util';
import { EDocAmountTone } from '@features/site-management/doc-management/shared/types/doc-amount.types';
import { formatDocParty } from '@features/site-management/doc-management/shared/utils/doc-party-name.util';

@Component({
  selector: 'app-get-payment-request',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SearchFilterComponent,
    WorkspaceDocMetricsComponent,
    PageHeaderComponent,
    DataTableComponent,
    DocWorkspaceContextComponent,
    DocAmountComponent,
    NgTemplateOutlet,
  ],
  templateUrl: './get-payment-request.component.html',
  styleUrl: './get-payment-request.component.scss',
})
export class GetPaymentRequestComponent implements OnInit {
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
  private readonly paymentRequestService = inject(PaymentRequestService);
  private readonly route = inject(ActivatedRoute);
  private readonly workspaceContext = inject(ProjectWorkspaceContextService);

  protected readonly APP_CONFIG = APP_CONFIG;
  protected readonly docRouteContext = signal<EDocContext | undefined>(
    undefined
  );
  protected readonly searchTerm = signal<string>('');
  /** The list's own approval status filter; its tiles in the metrics filter it too. */
  protected readonly approvalFilter = createDocApprovalFilter();
  /** Search box + approval status, in the list's own search & filter bar. */
  protected readonly listFilterConfig = buildDocListSearchFilterConfig(
    'Search by Invoice or PO Number',
    [DOC_APPROVAL_FILTER_FIELD_CONFIG]
  );
  protected readonly listFilterScope = DOC_LIST_SEARCH_FILTER_SCOPE;
  /** Opened from a document chain link: that document in the search box. */
  protected readonly listFilterPrefill = computed(
    (): Record<string, unknown> =>
      this.searchTerm() ? { [DOC_LIST_SEARCH_FIELD]: this.searchTerm() } : {}
  );

  protected readonly pageHeaderConfig = computed(
    (): IPageHeaderConfig => this.getPageHeaderConfig()
  );

  protected table!: IEnhancedTable;
  protected tableFilterData!: TableLazyLoadEvent;
  private readonly loadTrigger$ = new Subject<void>();

  constructor() {
    effect(() => {
      this.workspaceContext.filterSubmitVersion();
      // Untracked: the load reads and writes table signals, and tracking them made every
      // response re-run this effect (an endless request loop after a filter search).
      if (this.tableFilterData) {
        untracked(() => this.loadPaymentRequestList());
      }
    });
  }

  ngOnInit(): void {
    const docContext = this.route.parent?.snapshot.data[
      'docContext'
    ] as EDocContext;
    this.docRouteContext.set(docContext);
    this.table = this.dataTableService.createTable(
      createPaymentRequestTableEnhancedConfig()
    );

    this.loadTrigger$
      .pipe(
        switchMap(() => {
          this.table.setLoading(true);
          return this.paymentRequestService
            .getPaymentRequestList(this.prepareParamData())
            .pipe(
              finalize(() => this.table.setLoading(false)),
              catchError(error => {
                this.table.setLoadError();
                this.logger.logUserAction(
                  'Failed to load payment request records',
                  error
                );
                return EMPTY;
              })
            );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IPaymentRequestGetResponseDto) => {
          const { records, totalRecords } = response;
          this.table.setData(this.mapTableData(records));
          this.table.updateTableConfig({ totalRecords });
          this.logger.logUserAction(
            'Payment request records loaded successfully'
          );
        },
      });
  }

  private loadPaymentRequestList(): void {
    this.loadTrigger$.next();
  }

  private prepareParamData(): IPaymentRequestGetFormDto {
    const base =
      this.tableServerSideFilterAndSortService.buildQueryParams<IPaymentRequestGetFormDto>(
        this.tableFilterData,
        this.table.getHeaders()
      );

    const { search: workspaceSearch, ...workspaceFilters } =
      this.workspaceContext.filters();

    return {
      ...workspaceFilters,
      ...this.approvalFilter.params(),
      ...base,
      ...(workspaceSearch ? { poNumber: workspaceSearch } : {}),
      ...(this.searchTerm() ? { invoiceNumber: this.searchTerm() } : {}),
    };
  }

  /** Search & filter bar applied (or reset, with no values): load the list for it. */
  protected onListFilterSubmit(values: Record<string, unknown>): void {
    this.searchTerm.set(readDocListSearch(values));
    this.approvalFilter.apply(values);
    this.loadPaymentRequestList();
  }

  private mapTableData(
    response: IPaymentRequestGetBaseResponseDto[]
  ): IPaymentRequest[] {
    return response.map((record: IPaymentRequestGetBaseResponseDto) => {
      return {
        id: record.id,
        status: record.status,
        requestedAmount: record.requestedAmount,
        approvedAmount: record.approvedAmount,
        reason: record.reason,
        invoice: record.invoice,
        vendor: record.vendor,
        invoiceDoc: buildPaymentRequestInvoiceDoc(record),
        poDoc: buildPaymentRequestPoDoc(record),
        docWorkspaceContext: {
          companyName: record.site?.company?.name ?? '',
          partyName: formatDocParty(record.vendor) ?? '',
          projectName: record.site?.name ?? '',
          siteLocationSubtitle: [record.site?.city, record.site?.state]
            .filter((part): part is string => Boolean(part))
            .join(', '),
        },
        originalRawData: record,
      } satisfies IPaymentRequest;
    });
  }

  protected formatLinkedDocDate(value: string | null): string {
    if (!value) {
      return '—';
    }
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return '—';
    }
    return formatDate(
      parsed,
      APP_CONFIG.DATE_FORMATS.DEFAULT,
      APP_CONFIG.DATE_FORMATS.DISPLAY_LOCALE
    );
  }

  protected docPaymentRequestAmountSegments(
    row: IPaymentRequest
  ): IDocAmountSegment[] {
    return [
      {
        dataType: EDataType.CURRENCY,
        label: 'Requested',
        tone: EDocAmountTone.NEUTRAL,
        value: row.requestedAmount,
      },
      {
        dataType: EDataType.CURRENCY,
        label: 'Approved',
        tone: EDocAmountTone.NEUTRAL,
        value: row.approvedAmount,
      },
    ];
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadPaymentRequestList();
  }

  protected onHeaderButtonClick(actionName: string): void {
    if (actionName === 'addPaymentRequest') {
      this.openAddPaymentRequestDialog();
    }
  }

  private openAddPaymentRequestDialog(): void {
    this.confirmationDialogService.showConfirmationDialog(
      EButtonActionType.ADD,
      PAYMENT_REQUEST_ACTION_CONFIG_MAP[EButtonActionType.ADD],
      null,
      false,
      false,
      {
        docContext: this.docRouteContext(),
        projectName: this.workspaceContext.activeProjectId(),
        onSuccess: () => {
          this.loadPaymentRequestList();
        },
      }
    );
  }

  protected handlePaymentRequestTableActionClick(
    event: ITableActionClickEvent<IPaymentRequestGetBaseResponseDto>
  ): void {
    const { actionType, selectedRows } = event;
    const [selectedFirstRow] = selectedRows;

    if (!selectedFirstRow) {
      this.logger.error(
        'Payment request row action: selected row missing (unexpected)'
      );
      return;
    }

    if (actionType === EButtonActionType.VIEW) {
      this.showPaymentRequestDetailsDrawer(selectedFirstRow);
      return;
    }

    const showRecordSummary = actionType !== EButtonActionType.EDIT;

    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      PAYMENT_REQUEST_ACTION_CONFIG_MAP[actionType],
      showRecordSummary
        ? this.preparePaymentRequestRecordDetail(selectedFirstRow)
        : null,
      false,
      showRecordSummary,
      {
        selectedRecord: selectedRows,
        docContext: this.docRouteContext(),
        onSuccess: () => {
          this.loadPaymentRequestList();
        },
      }
    );
  }

  private preparePaymentRequestRecordDetail(
    selectedRow: IPaymentRequestGetBaseResponseDto
  ): IDataViewDetailsWithEntity {
    const entryData: IDataViewDetails['entryData'] = [
      {
        label: 'Invoice Number',
        value: selectedRow.invoice?.invoiceNumber ?? '—',
      },
      {
        label: 'Requested Amount',
        value: selectedRow.requestedAmount,
        type: EDataType.CURRENCY,
        format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
      },
    ];

    return {
      details: [
        {
          status: {
            approvalStatus: selectedRow.status,
          },
          entryData,
        },
      ],
      entity: {
        name: formatDocParty(selectedRow.vendor) ?? 'Payment request',
        subtitle: selectedRow.invoice?.invoiceNumber ?? selectedRow.id,
      },
    };
  }

  private showPaymentRequestDetailsDrawer(
    rowData: IPaymentRequestGetBaseResponseDto
  ): void {
    this.logger.logUserAction(
      'Opening Payment Request details drawer',
      rowData
    );

    this.drawerService.showDrawer(GetPaymentRequestDetailComponent, {
      header: 'Payment Request Details',
      subtitle: 'Detailed view of Payment Request',
      componentData: {
        paymentRequest: rowData,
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
          label: 'Add Payment Request',
          showInEmptyState: true,
          actionName: 'addPaymentRequest',
          permission: [APP_PERMISSION.PAYMENT_REQUEST_DOC.ADD],
        },
      ],
    };
  }
}
