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
import { ActivatedRoute } from '@angular/router';
import { readDocTabSearch } from '@shared/constants';
import { getPaymentTypeFilterFieldConfig } from '@features/site-management/doc-management/shared/config/payment-filter.config';
import { injectHeaderFilterQueryParams } from '@features/site-management/doc-management/shared/utils/header-filter-query-params.util';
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
  getBankTransferActionConfigMap,
  getBankTransferTableConfig,
  BANK_TRANSFER_DIRECTION_FILTER_FIELD_CONFIG,
  getBankTransferHasPaidFromAccountFilterFieldConfig,
  getBankTransferPaidFromAccountFilterFieldConfig,
} from '../../config';
import { AuthService } from '@features/auth-management/services/auth.service';
import {
  IBankTransferGetBaseResponseDto,
  IBankTransferGetFormDto,
  IBankTransferGetResponseDto,
} from '../../types/bank-transfer.dto';
import { IBankTransfer } from '../../types/bank-transfer.interface';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, finalize, Subject, switchMap } from 'rxjs';
import { BankTransferService } from '../../services/bank-transfer.service';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { WorkspaceDocMetricsComponent } from '@features/site-management/doc-management/shared/components/workspace-doc-metrics/workspace-doc-metrics.component';
import { SearchFilterComponent } from '@shared/components/search-filter/search-filter.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { COMMON_PAGE_HEADER_ACTIONS } from '@shared/config/common-page-header-actions.config';
import { GetBankTransferDetailComponent } from '../get-bank-transfer-detail/get-bank-transfer-detail.component';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { DocAmountComponent } from '@features/site-management/doc-management/shared/components/doc-amount/doc-amount.component';
import { DocReferenceComponent } from '@features/site-management/doc-management/shared/components/doc-reference/doc-reference.component';
import { DocWorkspaceContextComponent } from '@features/site-management/doc-management/shared/components/doc-workspace-context/doc-workspace-context.component';
import type { IDocAmountSegment } from '@features/site-management/doc-management/shared/types/doc-amount.interface';
import { ProjectWorkspaceContextService } from '@features/site-management/project-management/services/project-workspace-context.service';
import { DocReferenceHierarchy } from '@features/site-management/doc-management/shared/utils/doc-reference-hierarchy.builder';
import {
  buildDocListSearchFilterConfig,
  DOC_LIST_SEARCH_FIELD,
  DOC_LIST_SEARCH_FILTER_SCOPE,
} from '@features/site-management/doc-management/shared/config/doc-list-search-filter.config';
import {
  readDocListFilter,
  readDocListSearch,
} from '@features/site-management/doc-management/shared/utils/doc-list-search-filter.util';
import { getBankTransferTypeLabel } from '@features/site-management/doc-management/shared/utils/tax-register-status.util';
import { EDocAmountTone } from '@features/site-management/doc-management/shared/types/doc-amount.types';
import { EBankTransferDirection } from '../../types/bank-transfer.enum';
import { isAdvanceRefundTransfer } from '../../utils/bank-transfer-direction.util';
import { formatDocParty } from '@features/site-management/doc-management/shared/utils/doc-party-name.util';

@Component({
  selector: 'app-get-bank-transfer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SearchFilterComponent,
    WorkspaceDocMetricsComponent,
    PageHeaderComponent,
    DataTableComponent,
    DocAmountComponent,
    DocReferenceComponent,
    DocWorkspaceContextComponent,
  ],
  templateUrl: './get-bank-transfer.component.html',
})
export class GetBankTransferComponent implements OnInit {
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
  private readonly bankTransferService = inject(BankTransferService);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);
  private readonly workspaceContext = inject(ProjectWorkspaceContextService);

  private lastProjectIdForHeaderFilters: string | undefined;
  private readonly listFilter = viewChild(SearchFilterComponent);
  protected readonly docRouteContext = signal<EDocContext | undefined>(
    undefined
  );
  /** Vendor side holds both directions; the client side only receives. */
  protected readonly isPurchase = computed(
    () => this.docRouteContext() === EDocContext.PURCHASE
  );
  protected readonly searchTerm = signal<string>('');
  /** Page-header filters live in the URL, so refresh / shared links keep them. */
  private readonly headerParams = injectHeaderFilterQueryParams();
  protected readonly selectedPaidFromAccount = signal<string | undefined>(
    this.headerParams.read('account')
  );
  protected readonly selectedHasPaidFromAccount = signal<
    'true' | 'false' | undefined
  >(
    this.headerParams.read('hasAccount', ['true', 'false']) as
      | 'true'
      | 'false'
      | undefined
  );
  protected readonly paidFromAccountFilterFieldConfig = computed(() =>
    getBankTransferPaidFromAccountFilterFieldConfig(
      this.docRouteContext() ?? EDocContext.PURCHASE
    )
  );
  /** Payment type (invoice / advance / GST); options follow the side. */
  protected readonly paymentTypeFilterFieldConfig = computed(() =>
    getPaymentTypeFilterFieldConfig(this.docRouteContext())
  );
  protected readonly selectedPaymentType = signal<string | undefined>(
    this.headerParams.read('paymentType', ['INVOICE', 'ADVANCE', 'GST'])
  );
  protected readonly directionFilterFieldConfig =
    BANK_TRANSFER_DIRECTION_FILTER_FIELD_CONFIG;
  protected readonly selectedDirection = signal<
    EBankTransferDirection | undefined
  >(
    this.headerParams.read('direction', [
      EBankTransferDirection.PAID,
      EBankTransferDirection.RECEIVED,
    ]) as EBankTransferDirection | undefined
  );
  protected readonly hasPaidFromAccountFilterFieldConfig = computed(() =>
    getBankTransferHasPaidFromAccountFilterFieldConfig(
      this.docRouteContext() ?? EDocContext.PURCHASE
    )
  );

  /** Search box, then direction / payment type / account in the Filters panel. */
  protected readonly listFilterConfig = computed(() =>
    buildDocListSearchFilterConfig(
      'Search by PO / JMC / Invoice / Advance No., UTR or Amount',
      [
        ...(this.isPurchase() ? [this.directionFilterFieldConfig] : []),
        this.paymentTypeFilterFieldConfig(),
        this.paidFromAccountFilterFieldConfig(),
        this.hasPaidFromAccountFilterFieldConfig(),
      ]
    )
  );
  protected readonly listFilterScope = DOC_LIST_SEARCH_FILTER_SCOPE;
  /** The bar opens with the filters restored from the URL (read once, when it starts). */
  protected readonly listFilterPrefill = computed(
    (): Record<string, unknown> => ({
      ...(this.searchTerm()
        ? { [DOC_LIST_SEARCH_FIELD]: this.searchTerm() }
        : {}),
      direction: this.isPurchase() ? this.selectedDirection() : undefined,
      paymentType: this.selectedPaymentType(),
      paidFromAccount: this.selectedPaidFromAccount(),
      hasPaidFromAccount: this.selectedHasPaidFromAccount(),
    })
  );

  protected readonly pageHeaderConfig = computed(() =>
    this.getPageHeaderConfig()
  );

  protected table!: IEnhancedTable;
  protected tableFilterData!: TableLazyLoadEvent;
  private readonly loadTrigger$ = new Subject<void>();

  constructor() {
    effect(() => {
      const projectId = this.workspaceContext.selectedProjectId();
      this.workspaceContext.filterSubmitVersion();

      // Accounts belong to the project's company: clear them when the user switches project,
      // but keep the ones restored from the URL on first load.
      if (projectId !== this.lastProjectIdForHeaderFilters) {
        if (this.lastProjectIdForHeaderFilters !== undefined) {
          untracked(() =>
            this.listFilter()?.applyValues({
              paidFromAccount: null,
              hasPaidFromAccount: null,
            })
          );
          this.selectedPaidFromAccount.set(undefined);
          this.selectedHasPaidFromAccount.set(undefined);
          untracked(() =>
            this.headerParams.write({
              account: undefined,
              hasAccount: undefined,
            })
          );
        }
        this.lastProjectIdForHeaderFilters = projectId;
      }

      // Untracked: the load reads and writes table signals, and tracking them made every
      // response re-run this effect (an endless request loop after a filter search).
      if (this.tableFilterData) {
        untracked(() => this.loadBankTransferList());
      }
    });
  }

  ngOnInit(): void {
    // Opened from a document chain link: search that document.
    this.searchTerm.set(readDocTabSearch(this.route.snapshot.queryParamMap));
    const docContext = this.route.parent?.snapshot.data[
      'docContext'
    ] as EDocContext;
    this.docRouteContext.set(docContext);
    const loggedInUserId = this.authService.getCurrentUser()?.userId;
    this.table = this.dataTableService.createTable(
      getBankTransferTableConfig(docContext, loggedInUserId)
    );

    this.loadTrigger$
      .pipe(
        switchMap(() => {
          this.table.setLoading(true);
          return this.bankTransferService
            .getBankTransferList(this.prepareParamData())
            .pipe(
              finalize(() => this.table.setLoading(false)),
              catchError(error => {
                this.table.setLoadError();
                this.logger.logUserAction(
                  'Failed to load bank transfers',
                  error
                );
                return EMPTY;
              })
            );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IBankTransferGetResponseDto) => {
          const { records, totalRecords } = response;
          this.table.setData(this.mapTableData(records));
          this.table.updateTableConfig({ totalRecords });
          this.logger.logUserAction('Bank transfers loaded');
        },
      });
  }

  private loadBankTransferList(): void {
    this.loadTrigger$.next();
  }

  private prepareParamData(): IBankTransferGetFormDto {
    const base =
      this.tableServerSideFilterAndSortService.buildQueryParams<IBankTransferGetFormDto>(
        this.tableFilterData,
        this.table.getHeaders()
      );
    const docType = this.docRouteContext();
    const { search: workspaceSearch, ...workspaceFilters } =
      this.workspaceContext.filters();

    return {
      ...workspaceFilters,
      ...base,
      ...(docType ? { docType } : {}),
      ...(workspaceSearch ? { poNumber: workspaceSearch } : {}),
      ...(this.searchTerm() ? { search: this.searchTerm() } : {}),
      ...(this.selectedPaidFromAccount()
        ? { paidFromAccount: this.selectedPaidFromAccount() }
        : {}),
      ...(this.selectedPaymentType()
        ? {
            paymentType:
              this.selectedPaymentType() as IBankTransferGetFormDto['paymentType'],
          }
        : {}),
      ...(this.selectedHasPaidFromAccount()
        ? { hasPaidFromAccount: this.selectedHasPaidFromAccount() }
        : {}),
      ...(this.isPurchase() && this.selectedDirection()
        ? { direction: this.selectedDirection() }
        : {}),
    };
  }

  /** Search & filter bar applied (or reset, with no values): keep it in the URL, load again. */
  protected onListFilterSubmit(values: Record<string, unknown>): void {
    this.searchTerm.set(readDocListSearch(values));
    this.selectedDirection.set(
      readDocListFilter(values, 'direction', [
        EBankTransferDirection.PAID,
        EBankTransferDirection.RECEIVED,
      ]) as EBankTransferDirection | undefined
    );
    this.selectedPaymentType.set(readDocListFilter(values, 'paymentType'));
    this.selectedPaidFromAccount.set(
      readDocListFilter(values, 'paidFromAccount')
    );
    this.selectedHasPaidFromAccount.set(
      readDocListFilter(values, 'hasPaidFromAccount', ['true', 'false']) as
        | 'true'
        | 'false'
        | undefined
    );
    this.headerParams.write({
      direction: this.selectedDirection(),
      paymentType: this.selectedPaymentType(),
      account: this.selectedPaidFromAccount(),
      hasAccount: this.selectedHasPaidFromAccount(),
    });
    this.loadBankTransferList();
  }

  protected docBankTransferAmountSegments(
    row: IBankTransfer
  ): IDocAmountSegment[] {
    if (this.docRouteContext() === EDocContext.SALES) {
      // Contractor side: green + = received; red − = an advance refunded to the contractor.
      if (isAdvanceRefundTransfer(row.originalRawData)) {
        return [
          {
            dataType: EDataType.CURRENCY,
            label: 'Refunded',
            prefix: '−',
            tone: EDocAmountTone.DEDUCTION,
            value: row.transferAmount,
          },
        ];
      }
      return [
        {
          dataType: EDataType.CURRENCY,
          label: 'Received',
          tone: EDocAmountTone.NEUTRAL,
          value: row.transferAmount,
        },
      ];
    }
    // Vendor side: red − = paid to vendor, green + = advance refunded by vendor.
    const isCredit = isAdvanceRefundTransfer(row.originalRawData);
    return [
      {
        dataType: EDataType.CURRENCY,
        label: '',
        prefix: isCredit ? '+' : '−',
        tone: isCredit ? EDocAmountTone.PAID : EDocAmountTone.DEDUCTION,
        value: row.transferAmount,
      },
    ];
  }

  private mapTableData(
    response: IBankTransferGetBaseResponseDto[]
  ): IBankTransfer[] {
    return response.map(record => {
      const invoiceRef = record.invoice ?? record.bookPayment?.invoice ?? null;
      return {
        id: record.id,
        transferDate: record.transferDate,
        utrNumber: record.utrNumber,
        transferAmount: record.transferAmount,
        remarks: record.remarks,
        paymentTypeLabel: getBankTransferTypeLabel(record),
        docWorkspaceContext: {
          companyName: record.site.company.name,
          partyName:
            (record.partyType === EDocContext.SALES
              ? formatDocParty(record.contractor)
              : formatDocParty(record.vendor)) ?? '—',
          projectName: record.site.name,
          siteLocationSubtitle: `${record.site.city}, ${record.site.state}`,
        },
        documentReferenceHierarchy:
          DocReferenceHierarchy.forBankTransferDetailReference({
            poNumber:
              invoiceRef?.jmc?.po?.poNumber ??
              record.bookPayment?.advancePayment?.po?.poNumber ??
              record.advancePayment?.po?.poNumber,
            jmcNumber: invoiceRef?.jmc?.jmcNumber,
            invoiceNumber: invoiceRef?.invoiceNumber,
            // Advance refund: PO → Advance (no booking behind it).
            advanceNumber:
              record.bookPayment?.advancePayment?.advanceNumber ??
              record.advancePayment?.advanceNumber,
            bookPayment:
              record.partyType === EDocContext.PURCHASE
                ? (record.bookPayment?.bookingDate ?? null)
                : null,
          }),
        transferProofAttachmentKeys: this.proofKeysForBankTransferRow(record),
        paymentAdviceReferenceNumber:
          record.paymentAdvice?.referenceNumber ?? null,
        paymentAdvicePdfKeys: record.paymentAdvice?.pdfKey
          ? [record.paymentAdvice.pdfKey]
          : [],
        originalRawData: record,
      };
    });
  }

  private proofKeysForBankTransferRow(
    record: IBankTransferGetBaseResponseDto
  ): string[] {
    const fromBookPayment =
      record.partyType === EDocContext.PURCHASE && record.proofFileKey
        ? [record.proofFileKey]
        : [];
    if (fromBookPayment.length > 0) {
      return fromBookPayment;
    }
    return record.proofFileKey ? [record.proofFileKey] : [];
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadBankTransferList();
  }

  protected onHeaderButtonClick(actionName: string): void {
    if (actionName === 'addBankTransfer') {
      this.openAddDialog();
    }
  }

  private openAddDialog(): void {
    const docContext = this.docRouteContext();
    if (!docContext) {
      return;
    }

    this.confirmationDialogService.showConfirmationDialog(
      EButtonActionType.ADD,
      getBankTransferActionConfigMap(docContext)[EButtonActionType.ADD],
      null,
      false,
      false,
      {
        docContext: this.docRouteContext(),
        projectName: this.workspaceContext.activeProjectId(),
        onSuccess: () => this.loadBankTransferList(),
      }
    );
  }

  protected handleTableActionClick(
    event: ITableActionClickEvent<IBankTransferGetBaseResponseDto>
  ): void {
    const { actionType, selectedRows } = event;
    const raw = selectedRows[0];

    if (!raw) {
      this.logger.error(
        'Bank transfer row action: selected row missing (unexpected)'
      );
      return;
    }

    if (actionType === EButtonActionType.VIEW) {
      this.showDetailDrawer(raw);
      return;
    }

    const selectedRecord =
      actionType === EButtonActionType.SEND_EMAIL && raw.paymentAdvice
        ? [
            {
              id: raw.paymentAdvice.id,
              referenceNumber: raw.paymentAdvice.referenceNumber,
              pdfKey: raw.paymentAdvice.pdfKey,
              vendor: { email: raw.vendor?.email ?? null },
            },
          ]
        : [raw];

    const dynamicComponentInputs: Record<string, unknown> = {
      selectedRecord,
      ...(actionType === EButtonActionType.EDIT
        ? { docContext: this.docRouteContext() }
        : {}),
      ...(actionType === EButtonActionType.LOCK ||
      actionType === EButtonActionType.UNLOCK
        ? { lock: actionType === EButtonActionType.LOCK }
        : {}),
      onSuccess: () => this.loadBankTransferList(),
    };

    const showRecordSummary = actionType !== EButtonActionType.EDIT;
    const recordDetail = showRecordSummary
      ? this.prepareRecordDetail(raw)
      : null;

    const docContext = this.docRouteContext();
    if (!docContext) {
      return;
    }

    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      getBankTransferActionConfigMap(docContext)[actionType],
      recordDetail,
      false,
      showRecordSummary,
      dynamicComponentInputs
    );
  }

  private prepareRecordDetail(
    row: IBankTransferGetBaseResponseDto
  ): IDataViewDetailsWithEntity {
    const isSales = row.partyType === EDocContext.SALES;
    const entryData: IDataViewDetails['entryData'] = [
      {
        label: isSales ? 'Received Date' : 'Transfer Date',
        value: row.transferDate,
        type: EDataType.DATE,
        format: APP_CONFIG.DATE_FORMATS.DEFAULT,
      },
      {
        label: 'UTR / Reference',
        value: row.utrNumber,
      },
      {
        label: 'Amount',
        value: row.transferAmount,
        type: EDataType.CURRENCY,
        format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
      },
    ];
    return {
      details: [
        {
          entryData,
          status: {
            entryType: row.partyType,
          },
        },
      ],
      entity: {
        name: row.utrNumber,
      },
    };
  }

  private showDetailDrawer(row: IBankTransferGetBaseResponseDto): void {
    const isSales = row.partyType === EDocContext.SALES;
    this.drawerService.showDrawer(GetBankTransferDetailComponent, {
      header: isSales ? 'Bank received details' : 'Bank transfer details',
      subtitle: 'Detailed view',
      componentData: { bankTransfer: row },
    });
  }

  private getPageHeaderConfig(): IPageHeaderConfig {
    const isSales = this.docRouteContext() === EDocContext.SALES;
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
          label: isSales ? 'Add Bank Received' : 'Add Bank Transfer',
          actionName: 'addBankTransfer',
          permission: [APP_PERMISSION.BANK_TRANSFER_DOC.ADD],
        },
      ],
    };
  }
}
