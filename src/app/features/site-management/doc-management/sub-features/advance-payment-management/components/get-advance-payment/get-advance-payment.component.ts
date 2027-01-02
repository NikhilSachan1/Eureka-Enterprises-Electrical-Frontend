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
  ADVANCE_PAYMENT_ACTION_CONFIG_MAP,
  createAdvancePaymentTableEnhancedConfig,
} from '../../config';
import {
  IAdvancePaymentGetBaseResponseDto,
  IAdvancePaymentGetFormDto,
  IAdvancePaymentGetResponseDto,
} from '../../types/advance-payment.dto';
import {
  IAdvancePayment,
  IAdvancePaymentDetailDrawerData,
  IAdvanceSideText,
} from '../../types/advance-payment.interface';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, finalize, Subject, switchMap } from 'rxjs';
import { AdvancePaymentService } from '../../services/advance-payment.service';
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
import { GetAdvancePaymentDetailComponent } from '../get-advance-payment-detail/get-advance-payment-detail.component';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { DocWorkspaceContextComponent } from '@features/site-management/doc-management/shared/components/doc-workspace-context/doc-workspace-context.component';
import { DocAmountComponent } from '@features/site-management/doc-management/shared/components/doc-amount/doc-amount.component';
import type { IDocAmountSegment } from '@features/site-management/doc-management/shared/types/doc-amount.interface';
import { ProjectWorkspaceContextService } from '@features/site-management/project-management/services/project-workspace-context.service';
import {
  buildAdvancePaymentPoDoc,
  buildAdvancePaymentWorkspaceContext,
  resolveAdvancePaymentFileKeys,
  resolveAdvancePaymentPoNumber,
  resolveAdvancePaymentVendorName,
} from '../../utils/advance-payment-table-row.util';

import { WorkspaceDocMetricsComponent } from '@features/site-management/doc-management/shared/components/workspace-doc-metrics/workspace-doc-metrics.component';
import { EDocAmountTone } from '@features/site-management/doc-management/shared/types/doc-amount.types';
import { ADVANCE_SIDE_TEXT } from '../../constants/advance-side.constants';

@Component({
  selector: 'app-get-advance-payment',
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
  templateUrl: './get-advance-payment.component.html',
  styleUrl: './get-advance-payment.component.scss',
})
export class GetAdvancePaymentComponent implements OnInit {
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
  private readonly advancePaymentService = inject(AdvancePaymentService);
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
    'Search by Advance / PO Number or Amount',
    [DOC_APPROVAL_FILTER_FIELD_CONFIG]
  );
  protected readonly listFilterScope = DOC_LIST_SEARCH_FILTER_SCOPE;
  /** Opened from a document chain link: that document in the search box. */
  protected readonly listFilterPrefill = computed(
    (): Record<string, unknown> =>
      this.searchTerm() ? { [DOC_LIST_SEARCH_FIELD]: this.searchTerm() } : {}
  );
  /** Labels of the tab's side: vendor advance paid, or contractor advance received. */
  protected readonly sideText = computed(
    (): IAdvanceSideText =>
      ADVANCE_SIDE_TEXT[this.docRouteContext() ?? EDocContext.PURCHASE]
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
        untracked(() => this.loadAdvancePaymentList());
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
    this.table = this.dataTableService.createTable(
      createAdvancePaymentTableEnhancedConfig(docContext)
    );

    this.loadTrigger$
      .pipe(
        switchMap(() => {
          this.table.setLoading(true);
          return this.advancePaymentService
            .getAdvancePaymentList(this.prepareParamData())
            .pipe(
              finalize(() => this.table.setLoading(false)),
              catchError(error => {
                this.table.setLoadError();
                this.logger.logUserAction(
                  'Failed to load advance payment records',
                  error
                );
                return EMPTY;
              })
            );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IAdvancePaymentGetResponseDto) => {
          const { records, totalRecords } = response;
          this.table.setData(this.mapTableData(records));
          this.table.updateTableConfig({ totalRecords });
          this.logger.logUserAction(
            'Advance payment records loaded successfully'
          );
        },
      });
  }

  private loadAdvancePaymentList(): void {
    this.loadTrigger$.next();
  }

  private prepareParamData(): IAdvancePaymentGetFormDto {
    const base =
      this.tableServerSideFilterAndSortService.buildQueryParams<IAdvancePaymentGetFormDto>(
        this.tableFilterData,
        this.table.getHeaders()
      );

    const { search: workspaceSearch, ...workspaceFilters } =
      this.workspaceContext.filters();
    const docType = this.docRouteContext();

    return {
      ...workspaceFilters,
      ...this.approvalFilter.params(),
      ...base,
      // Only this tab's side: vendor and contractor advances share the table.
      ...(docType ? { docType } : {}),
      ...(workspaceSearch ? { poNumber: workspaceSearch } : {}),
      ...(this.searchTerm() ? { search: this.searchTerm() } : {}),
    };
  }

  /** Search & filter bar applied (or reset, with no values): load the list for it. */
  protected onListFilterSubmit(values: Record<string, unknown>): void {
    this.searchTerm.set(readDocListSearch(values));
    this.approvalFilter.apply(values);
    this.loadAdvancePaymentList();
  }

  private mapTableData(
    response: IAdvancePaymentGetBaseResponseDto[]
  ): IAdvancePayment[] {
    return response.map((record: IAdvancePaymentGetBaseResponseDto) => {
      return {
        id: record.id,
        advanceNumber: record.advanceNumber,
        approvalStatus: record.approvalStatus,
        amount: record.amount,
        advanceDate: record.advanceDate,
        settledAmount: record.settledAmount,
        balanceAmount: record.balanceAmount,
        recoveredAmount: record.recoveredAmount,
        refundedAmount: record.refundedAmount,
        lossAmount: record.lossAmount,
        pendingLossAmount: record.pendingLossAmount,
        po: record.po,
        vendor: record.vendor,
        contractor: record.contractor,
        partyType: record.partyType,
        site: record.site,
        company: record.company,
        poDoc: buildAdvancePaymentPoDoc(record),
        fileKeys: resolveAdvancePaymentFileKeys(record),
        docWorkspaceContext: buildAdvancePaymentWorkspaceContext(record),
        originalRawData: record,
      } satisfies IAdvancePayment;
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

  protected docAdvancePaymentAmountSegments(
    row: IAdvancePayment
  ): IDocAmountSegment[] {
    const text = this.sideText();
    const isContractor = this.docRouteContext() === EDocContext.SALES;
    return [
      {
        dataType: EDataType.CURRENCY,
        label: 'Amount',
        tone: EDocAmountTone.NEUTRAL,
        value: row.amount,
      },
      {
        dataType: EDataType.CURRENCY,
        label: 'Settled',
        tone: EDocAmountTone.PAID,
        value: row.settledAmount,
      },
      // Contractor advance: the money comes in by hand after approval, maybe in parts.
      ...(isContractor
        ? [
            {
              dataType: EDataType.CURRENCY,
              label: text.movedShort,
              tone: EDocAmountTone.PAID,
              value: row.originalRawData.paidAmount ?? 0,
            } satisfies IDocAmountSegment,
          ]
        : []),
      // Refunds (money back) and approved losses (not coming back) are shown apart.
      ...(Number(row.refundedAmount ?? 0) > 0
        ? [
            {
              dataType: EDataType.CURRENCY,
              label: 'Refund',
              tone: EDocAmountTone.PAID,
              value: row.refundedAmount,
            } satisfies IDocAmountSegment,
          ]
        : []),
      ...(Number(row.lossAmount ?? 0) > 0
        ? [
            {
              dataType: EDataType.CURRENCY,
              label: text.lossShort,
              tone: isContractor
                ? EDocAmountTone.PAID
                : EDocAmountTone.DEDUCTION,
              value: row.lossAmount,
            } satisfies IDocAmountSegment,
          ]
        : []),
      ...(Number(row.pendingLossAmount ?? 0) > 0
        ? [
            {
              dataType: EDataType.CURRENCY,
              label: text.lossPendingShort,
              tone: EDocAmountTone.PENDING,
              value: row.pendingLossAmount,
            } satisfies IDocAmountSegment,
          ]
        : []),
      {
        dataType: EDataType.CURRENCY,
        label: 'Balance',
        tone: EDocAmountTone.NEUTRAL,
        value: row.balanceAmount,
      },
    ];
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadAdvancePaymentList();
  }

  protected onHeaderButtonClick(actionName: string): void {
    if (actionName === 'addAdvancePayment') {
      this.openAddAdvancePaymentDialog();
    }
  }

  private openAddAdvancePaymentDialog(): void {
    const addConfig = ADVANCE_PAYMENT_ACTION_CONFIG_MAP[EButtonActionType.ADD];
    this.confirmationDialogService.showConfirmationDialog(
      EButtonActionType.ADD,
      {
        ...addConfig,
        dialogConfig: {
          ...addConfig.dialogConfig,
          header: this.sideText().addButton,
          message: this.sideText().addDialogMessage,
        },
      },
      null,
      false,
      false,
      {
        docContext: this.docRouteContext(),
        projectName: this.workspaceContext.activeProjectId(),
        onSuccess: () => {
          this.loadAdvancePaymentList();
        },
      }
    );
  }

  protected handleAdvancePaymentTableActionClick(
    event: ITableActionClickEvent<IAdvancePaymentGetBaseResponseDto>
  ): void {
    const { actionType, selectedRows } = event;
    const [selectedFirstRow] = selectedRows;

    if (!selectedFirstRow) {
      this.logger.error(
        'Advance payment row action: selected row missing (unexpected)'
      );
      return;
    }

    if (actionType === EButtonActionType.VIEW) {
      this.showAdvancePaymentDetailsDrawer(selectedFirstRow);
      return;
    }

    // Edit, Close Balance and Record Receipt show their own form / summary instead of the record summary.
    const showRecordSummary =
      actionType !== EButtonActionType.EDIT &&
      actionType !== EButtonActionType.CLOSE_ADVANCE &&
      actionType !== EButtonActionType.RECORD_ADVANCE_RECEIPT;

    const actionConfig = ADVANCE_PAYMENT_ACTION_CONFIG_MAP[actionType];
    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      actionType === EButtonActionType.CLOSE_ADVANCE
        ? {
            ...actionConfig,
            dialogConfig: {
              ...actionConfig.dialogConfig,
              message: this.sideText().closeIntro,
            },
          }
        : actionConfig,
      showRecordSummary
        ? this.prepareAdvancePaymentRecordDetail(selectedFirstRow)
        : null,
      false,
      showRecordSummary,
      {
        selectedRecord: selectedRows,
        docContext: this.docRouteContext(),
        onSuccess: () => {
          this.loadAdvancePaymentList();
        },
      }
    );
  }

  private prepareAdvancePaymentRecordDetail(
    selectedRow: IAdvancePaymentGetBaseResponseDto
  ): IDataViewDetailsWithEntity {
    const entryData: IDataViewDetails['entryData'] = [
      {
        label: 'Advance No.',
        value: selectedRow.advanceNumber ?? '—',
      },
      {
        label: 'PO Number',
        value: resolveAdvancePaymentPoNumber(selectedRow) ?? '—',
      },
      {
        label: 'Advance Amount',
        value: selectedRow.amount,
        type: EDataType.CURRENCY,
        format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
      },
      {
        label: 'Attachment',
        value: resolveAdvancePaymentFileKeys(selectedRow),
        type: EDataType.ATTACHMENTS,
      },
    ];

    return {
      details: [
        {
          status: {
            approvalStatus: selectedRow.approvalStatus,
          },
          entryData,
        },
      ],
      entity: {
        name:
          resolveAdvancePaymentVendorName(selectedRow).trim() ||
          'Advance payment',
        subtitle:
          selectedRow.advanceNumber ??
          resolveAdvancePaymentPoNumber(selectedRow) ??
          selectedRow.id,
      },
    };
  }

  private showAdvancePaymentDetailsDrawer(
    rowData: IAdvancePaymentGetBaseResponseDto
  ): void {
    this.logger.logUserAction(
      'Opening Advance Payment details drawer',
      rowData
    );

    this.drawerService.showDrawer(GetAdvancePaymentDetailComponent, {
      header: this.sideText().drawerHeader,
      subtitle: this.sideText().drawerSubtitle,
      componentData: {
        advancePayment: rowData,
      } satisfies IAdvancePaymentDetailDrawerData,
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
          label: this.sideText().addButton,
          showInEmptyState: true,
          actionName: 'addAdvancePayment',
          permission: [APP_PERMISSION.ADVANCE_PAYMENT_DOC.ADD],
        },
      ],
    };
  }
}
