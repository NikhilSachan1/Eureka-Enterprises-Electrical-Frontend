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
import { readDocTabSearch } from '@shared/constants';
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
import {
  BOOK_PAYMENT_ACTION_CONFIG_MAP,
  createBookPaymentTableEnhancedConfig,
} from '../../config';
import { AuthService } from '@features/auth-management/services/auth.service';
import {
  IBookPaymentGetBaseResponseDto,
  IBookPaymentGetFormDto,
  IBookPaymentGetResponseDto,
} from '../../types/book-payment.dto';
import { IBookPayment } from '../../types/book-payment.interface';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, finalize, Subject, switchMap } from 'rxjs';
import { BookPaymentService } from '../../services/book-payment.service';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { COMMON_PAGE_HEADER_ACTIONS } from '@shared/config/common-page-header-actions.config';
import { GetBookPaymentDetailComponent } from '../get-book-payment-detail/get-book-payment-detail.component';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { DocReferenceComponent } from '@features/site-management/doc-management/shared/components/doc-reference/doc-reference.component';
import { DocWorkspaceContextComponent } from '@features/site-management/doc-management/shared/components/doc-workspace-context/doc-workspace-context.component';
import { ProjectWorkspaceContextService } from '@features/site-management/project-management/services/project-workspace-context.service';
import { DocReferenceHierarchy } from '@features/site-management/doc-management/shared/utils/doc-reference-hierarchy.builder';
import { UnlockRequestComponent } from '@features/site-management/doc-management/shared/components/unlock-request/unlock-request.component';
import { getBookPaymentTypeLabel } from '@features/site-management/doc-management/shared/utils/tax-register-status.util';

import { WorkspaceDocMetricsComponent } from '@features/site-management/doc-management/shared/components/workspace-doc-metrics/workspace-doc-metrics.component';
import {
  BOOKING_TRANSFER_FILTER_FIELD_CONFIG,
  getPaymentTypeFilterFieldConfig,
} from '@features/site-management/doc-management/shared/config/payment-filter.config';
import {
  injectHeaderFilterQueryParams,
  selectOptionValues,
} from '@features/site-management/doc-management/shared/utils/header-filter-query-params.util';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { FormsModule } from '@angular/forms';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { formatDocParty } from '@features/site-management/doc-management/shared/utils/doc-party-name.util';

@Component({
  selector: 'app-get-book-payment',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    WorkspaceDocMetricsComponent,
    PageHeaderComponent,
    DataTableComponent,
    DocReferenceComponent,
    DocWorkspaceContextComponent,
    UnlockRequestComponent,
    InputFieldComponent,
    FormsModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
  ],
  templateUrl: './get-book-payment.component.html',
  styleUrl: './get-book-payment.component.scss',
})
export class GetBookPaymentComponent implements OnInit {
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
  private readonly bookPaymentService = inject(BookPaymentService);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);
  private readonly workspaceContext = inject(ProjectWorkspaceContextService);

  protected readonly docRouteContext = signal<EDocContext | undefined>(
    undefined
  );
  protected readonly searchTerm = signal<string>('');
  protected searchInput = '';
  private searchDebounceTimer?: ReturnType<typeof setTimeout>;

  /** Header filters (kept in the URL): payment type, and whether the transfer is done. */
  private readonly headerParams = injectHeaderFilterQueryParams();
  protected readonly paymentTypeFilterFieldConfig =
    getPaymentTypeFilterFieldConfig(EDocContext.PURCHASE);
  protected readonly transferFilterFieldConfig =
    BOOKING_TRANSFER_FILTER_FIELD_CONFIG;
  protected readonly selectedPaymentType = signal<string | undefined>(
    this.headerParams.read(
      'paymentType',
      selectOptionValues(this.paymentTypeFilterFieldConfig)
    )
  );
  protected readonly selectedTransfer = signal<string | undefined>(
    this.headerParams.read('transfer', ['true', 'false'])
  );

  protected readonly pageHeaderConfig = computed(() =>
    this.getPageHeaderConfig()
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
        untracked(() => this.loadBookPaymentList());
      }
    });
  }

  ngOnInit(): void {
    const tabSearch = readDocTabSearch(this.route.snapshot.queryParamMap);
    if (tabSearch) {
      this.searchTerm.set(tabSearch);
      this.searchInput = tabSearch;
    }
    this.destroyRef.onDestroy(() => clearTimeout(this.searchDebounceTimer));

    const docContext = this.route.parent?.snapshot.data[
      'docContext'
    ] as EDocContext;
    this.docRouteContext.set(docContext);
    const loggedInUserId = this.authService.getCurrentUser()?.userId;
    this.table = this.dataTableService.createTable(
      createBookPaymentTableEnhancedConfig(loggedInUserId)
    );

    this.loadTrigger$
      .pipe(
        switchMap(() => {
          this.table.setLoading(true);
          return this.bookPaymentService
            .getBookPaymentList(this.prepareParamData())
            .pipe(
              finalize(() => this.table.setLoading(false)),
              catchError(error => {
                this.table.setLoadError();
                this.logger.logUserAction(
                  'Failed to load book payments',
                  error
                );
                return EMPTY;
              })
            );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IBookPaymentGetResponseDto) => {
          const { records, totalRecords } = response;
          this.table.setData(this.mapTableData(records));
          this.table.updateTableConfig({ totalRecords });
          this.logger.logUserAction('Book payments loaded');
        },
      });
  }

  private loadBookPaymentList(): void {
    this.loadTrigger$.next();
  }

  private prepareParamData(): IBookPaymentGetFormDto {
    const base =
      this.tableServerSideFilterAndSortService.buildQueryParams<IBookPaymentGetFormDto>(
        this.tableFilterData,
        this.table.getHeaders()
      );
    const { search: workspaceSearch, ...workspaceFilters } =
      this.workspaceContext.filters();
    delete workspaceFilters.approvalStatus;

    return {
      ...workspaceFilters,
      ...base,
      ...(workspaceSearch ? { poNumber: workspaceSearch } : {}),
      ...(this.searchTerm() ? { invoiceNumber: this.searchTerm() } : {}),
      ...(this.selectedPaymentType()
        ? {
            paymentType:
              this.selectedPaymentType() as IBookPaymentGetFormDto['paymentType'],
          }
        : {}),
      ...(this.selectedTransfer()
        ? { hasTransfer: this.selectedTransfer() === 'true' }
        : {}),
    };
  }

  protected onSearchInput(value: string): void {
    clearTimeout(this.searchDebounceTimer);
    this.searchDebounceTimer = setTimeout(() => {
      this.searchTerm.set(value.trim());
      this.loadBookPaymentList();
    }, 400);
  }

  protected onPaymentTypeFilterChange(value: unknown): void {
    this.selectedPaymentType.set(
      typeof value === 'string' && value.length > 0 ? value : undefined
    );
    this.headerParams.write({ paymentType: this.selectedPaymentType() });
    this.loadBookPaymentList();
  }

  protected onTransferFilterChange(value: unknown): void {
    this.selectedTransfer.set(
      value === 'true' || value === 'false' ? value : undefined
    );
    this.headerParams.write({ transfer: this.selectedTransfer() });
    this.loadBookPaymentList();
  }

  private mapTableData(
    response: IBookPaymentGetBaseResponseDto[]
  ): IBookPayment[] {
    return response.map(record => ({
      id: record.id,
      bookingDate: record.bookingDate,
      invoice: record.invoice,
      paymentTotalAmount: record.paymentTotalAmount,
      hasTransfer: record.hasTransfer ?? false,
      transferStatusLabel: record.hasTransfer === true ? 'Done' : 'Pending',
      paymentTypeLabel: getBookPaymentTypeLabel(record.sourceType),
      paymentHoldReasonDisplay: record.paymentHoldReason?.trim() ?? '—',
      paymentHoldReason: record.paymentHoldReason,
      isLocked: record.isLocked,
      unlockRequestedAt: record.unlockRequestedAt,
      unlockRequestedByUser: record.unlockRequestedByUser,
      unlockReason: record.unlockReason,
      docWorkspaceContext: {
        companyName: record.site.company.name,
        partyName: formatDocParty(record.vendor) ?? '',
        projectName: record.site.name,
        siteLocationSubtitle: `${record.site.city}, ${record.site.state}`,
      },
      documentReferenceHierarchy: DocReferenceHierarchy.forBookPaymentRow({
        poNumber:
          record.invoice?.jmc?.po?.poNumber ??
          record.advancePayment?.po?.poNumber,
        jmcNumber: record.invoice?.jmc?.jmcNumber,
        invoiceNumber: record.invoice?.invoiceNumber,
        advanceNumber: record.advancePayment?.advanceNumber,
      }),
      originalRawData: record,
    }));
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadBookPaymentList();
  }

  protected onHeaderButtonClick(actionName: string): void {
    if (actionName === 'addBookPayment') {
      this.openAddBookPaymentDialog();
    }
  }

  private openAddBookPaymentDialog(): void {
    this.confirmationDialogService.showConfirmationDialog(
      EButtonActionType.ADD,
      BOOK_PAYMENT_ACTION_CONFIG_MAP[EButtonActionType.ADD],
      null,
      false,
      false,
      {
        docContext: this.docRouteContext(),
        projectName: this.workspaceContext.activeProjectId(),
        onSuccess: () => this.loadBookPaymentList(),
      }
    );
  }

  protected handleBookPaymentTableActionClick(
    event: ITableActionClickEvent<IBookPaymentGetBaseResponseDto>
  ): void {
    const { actionType, selectedRows } = event;
    const selectedFirstRow = selectedRows[0];

    if (!selectedFirstRow) {
      this.logger.error(
        'Book payment row action: selected row missing (unexpected)'
      );
      return;
    }

    if (actionType === EButtonActionType.VIEW) {
      this.showBookPaymentDetailsDrawer(selectedFirstRow);
      return;
    }

    const dynamicComponentInputs: Record<string, unknown> = {
      selectedRecord: selectedRows,
      docContext: this.docRouteContext(),
      onSuccess: () => this.loadBookPaymentList(),
    };

    const showRecordSummary = actionType !== EButtonActionType.EDIT;
    const recordDetail = showRecordSummary
      ? this.prepareBookPaymentRecordDetail(selectedFirstRow)
      : null;

    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      BOOK_PAYMENT_ACTION_CONFIG_MAP[actionType],
      recordDetail,
      false,
      showRecordSummary,
      dynamicComponentInputs
    );
  }

  private prepareBookPaymentRecordDetail(
    row: IBookPaymentGetBaseResponseDto
  ): IDataViewDetailsWithEntity {
    const entryData: IDataViewDetails['entryData'] = [
      {
        label: 'Booking Date',
        value: row.bookingDate,
        type: EDataType.DATE,
        format: APP_CONFIG.DATE_FORMATS.DEFAULT,
      },
      {
        label: 'Bank transfer',
        value: row.hasTransfer === true ? 'Done' : 'Pending',
      },
      {
        label: 'Payment hold reason',
        value: row.paymentHoldReason ?? '-',
      },
      {
        label: 'Amount',
        value: row.paymentTotalAmount,
        type: EDataType.CURRENCY,
        format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
      },
    ];
    return {
      details: [
        {
          entryData,
        },
      ],
      entity: {
        name: `${row.vendor?.name ?? ''}`.trim() || 'Book payment',
        subtitle:
          row.invoice?.invoiceNumber ??
          row.advancePayment?.advanceNumber ??
          row.id,
      },
    };
  }

  private showBookPaymentDetailsDrawer(
    row: IBookPaymentGetBaseResponseDto
  ): void {
    this.drawerService.showDrawer(GetBookPaymentDetailComponent, {
      header: 'Book payment details',
      subtitle: 'Detailed view',
      componentData: { bookPayment: row },
    });
  }

  private getPageHeaderConfig(): IPageHeaderConfig {
    return {
      title: '',
      subtitle: '',
      showHeaderButton: true,
      showGoBackButton: false,
      showNotificationBell: false,
      showHeaderFilter: true,
      headerButtonConfig: [
        {
          ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_1,
          label: 'Add Book Payment',
          showInEmptyState: true,
          actionName: 'addBookPayment',
          permission: [APP_PERMISSION.BOOK_PAYMENT_DOC.ADD],
        },
      ],
    };
  }
}
