import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  signal,
  TemplateRef,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { LoggerService } from '@core/services';
import { DocAmountComponent } from '@features/site-management/doc-management/shared/components/doc-amount/doc-amount.component';
import { InvoicePaymentSummaryComponent } from '@features/site-management/doc-management/shared/components/invoice-payment-summary/invoice-payment-summary.component';
import { DocWorkspaceContextComponent } from '@features/site-management/doc-management/shared/components/doc-workspace-context/doc-workspace-context.component';
import { DocReferenceComponent } from '@features/site-management/doc-management/shared/components/doc-reference/doc-reference.component';
import { ADVANCE_PAYMENT_ACTION_CONFIG_MAP } from '@features/site-management/doc-management/sub-features/advance-payment-management/config';
import { ADVANCE_SIDE_TEXT } from '@features/site-management/doc-management/sub-features/advance-payment-management/constants/advance-side.constants';
import { AdvancePaymentService } from '@features/site-management/doc-management/sub-features/advance-payment-management/services/advance-payment.service';
import { buildAdvancePaymentRecordDetail } from '@features/site-management/doc-management/sub-features/advance-payment-management/utils/advance-payment-record-detail.util';
import { EPaymentTypeFilter } from '@features/site-management/doc-management/shared/config/payment-filter.config';
import { getBankTransferActionConfigMap } from '@features/site-management/doc-management/sub-features/bank-transfer-management/config';
import { BOOK_PAYMENT_ACTION_CONFIG_MAP } from '@features/site-management/doc-management/sub-features/book-payment-management/config';
import { INVOICE_ACTION_CONFIG_MAP } from '@features/site-management/doc-management/sub-features/invoice-management/config';
import { InvoiceService } from '@features/site-management/doc-management/sub-features/invoice-management/services/invoice.service';
import { buildInvoiceRecordDetail } from '@features/site-management/doc-management/sub-features/invoice-management/utils/invoice-record-detail.util';
import { JMC_ACTION_CONFIG_MAP } from '@features/site-management/doc-management/sub-features/jmc-management/config';
import { PO_ACTION_CONFIG_MAP } from '@features/site-management/doc-management/sub-features/po-management/config';
import { REPORT_ACTION_CONFIG_MAP } from '@features/site-management/doc-management/sub-features/report-management/config';
import { getGstActionConfig } from '@features/site-management/doc-management/sub-features/gst-management/config';
import { GstService } from '@features/site-management/doc-management/sub-features/gst-management/services/gst.service';
import { buildGstEntryRecordDetail } from '@features/site-management/doc-management/sub-features/gst-management/utils/gst-entry-record-detail.util';
import { getTdsActionConfig } from '@features/site-management/doc-management/sub-features/tds-management/config';
import { TdsService } from '@features/site-management/doc-management/sub-features/tds-management/services/tds.service';
import { buildTdsEntryRecordDetail } from '@features/site-management/doc-management/sub-features/tds-management/utils/tds-entry-record-detail.util';
import {
  getGstSettleDisableReason,
  getTdsChallanDisableReason,
  getTdsVerifyDisableReason,
} from '@features/site-management/doc-management/shared/utils/tax-register-status.util';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { ProjectDocumentStatusDetailComponent } from '@features/site-management/project-management/components/project-document-status-detail/project-document-status-detail.component';
import { ProjectWorkspaceContextService } from '@features/site-management/project-management/services/project-workspace-context.service';
import { ProjectWorkspaceDocumentStatusService } from '@features/site-management/project-management/services/project-workspace-document-status.service';
import { buildScopedBreakdownSnapshot } from '@features/site-management/project-management/utility/workspace-document-status-row.util';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { DocMetricsPanelComponent } from '@features/site-management/doc-management/shared/components/doc-metrics-panel/doc-metrics-panel.component';
import {
  buildBillMetricStats,
  buildBillMoneyCards,
} from '../../utils/bill-metrics.util';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { StatusTagComponent } from '@shared/components/status-tag/status-tag.component';
import {
  DOC_TAB_SEARCH_QUERY_KEY,
  DOC_TAB_STAGE_QUERY_KEY,
} from '@shared/constants';
import { injectDocTabParam } from '@features/site-management/doc-management/shared/utils/doc-tab-param.util';
import {
  AppConfigurationService,
  ConfirmationDialogService,
  LoadingService,
  NotificationService,
  TableService,
} from '@shared/services';
import { finalize, Observable } from 'rxjs';
import {
  EButtonActionType,
  IDataViewDetailsWithEntity,
  IDialogActionConfig,
  IEnhancedTable,
  IMetricFilterTarget,
  ITableActionClickEvent,
  TMetricFilter,
} from '@shared/types';
import {
  BILL_HEADER_ACTION,
  buildBillPageHeaderConfig,
  createBillTableEnhancedConfig,
} from '../../config';
import {
  BILL_EMPTY_AMOUNT_SEGMENTS,
  BILL_RECORD_LOADER,
  BILL_SETTLE_FROM_ADVANCE_MESSAGE,
  BILL_STAGE_FILTER_FIELD,
  BILL_TAX_LOADER,
  BILL_TAX_MESSAGE,
} from '../../constants/bill.constants';
import { EBillStageGroup } from '../../types/bill.enum';
import { IBillLoader, IBillRow } from '../../types/bill.interface';
import {
  buildBillRecordDetail,
  withBillDocuments,
} from '../../utils/bill-record-detail.util';
import {
  buildBillDetailTarget,
  buildBillRows,
  summarizeBills,
} from '../../utils/bill-row.util';

/**
 * Project workspace bills: one row per JMC with its PO, report, invoice and payments, and one per
 * advance of the PO, each with its next step as a button. Read from the workspace's document breakdown; filtered in the page.
 */
@Component({
  selector: 'app-get-bill',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageHeaderComponent,
    DocMetricsPanelComponent,
    DataTableComponent,
    DocReferenceComponent,
    DocWorkspaceContextComponent,
    DocAmountComponent,
    InvoicePaymentSummaryComponent,
    StatusTagComponent,
    ProjectDocumentStatusDetailComponent,
  ],
  templateUrl: './get-bill.component.html',
  styleUrl: './get-bill.component.scss',
})
export class GetBillComponent {
  private readonly logger = inject(LoggerService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly notificationService = inject(NotificationService);
  private readonly loadingService = inject(LoadingService);
  private readonly appConfigurationService = inject(AppConfigurationService);
  private readonly invoiceService = inject(InvoiceService);
  private readonly advancePaymentService = inject(AdvancePaymentService);
  private readonly gstService = inject(GstService);
  private readonly tdsService = inject(TdsService);
  private readonly dataTableService = inject(TableService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly workspaceContext = inject(ProjectWorkspaceContextService);
  protected readonly documentStatus = inject(
    ProjectWorkspaceDocumentStatusService,
    { optional: true }
  );

  /** From the parent route: contractor-doc (sales) / vendor-doc (purchase). */
  protected readonly side: EDocContext =
    (this.route.parent?.snapshot.data['docContext'] as EDocContext) ??
    EDocContext.SALES;
  protected readonly isSales = this.side === EDocContext.SALES;
  private readonly invoiceDialogAmountsTpl = viewChild<TemplateRef<unknown>>(
    'invoiceDialogAmounts'
  );
  protected readonly emptyAmount = BILL_EMPTY_AMOUNT_SEGMENTS;

  protected readonly table: IEnhancedTable = this.dataTableService.createTable(
    createBillTableEnhancedConfig(this.side)
  );
  protected readonly pageHeaderConfig = buildBillPageHeaderConfig();

  /** The search box and the picked step, kept in the URL. */
  private readonly tabSearch = injectDocTabParam(DOC_TAB_SEARCH_QUERY_KEY);
  private readonly tabStage = injectDocTabParam(
    DOC_TAB_STAGE_QUERY_KEY,
    Object.values(EBillStageGroup)
  );
  protected readonly searchTerm = this.tabSearch.value;
  private readonly stageGroup = computed(
    () => (this.tabStage.value() || null) as EBillStageGroup | null
  );

  /** No project picked: the list covers every project the user can read. */
  protected readonly allProjects = computed(
    () => !(this.documentStatus?.hasProjectContext() ?? false)
  );

  private readonly source = computed(() =>
    this.allProjects()
      ? this.documentStatus?.allProjectsBreakdown()
      : this.documentStatus?.breakdown()
  );

  protected readonly loading = computed(() => this.source()?.loading ?? false);

  private readonly rows = computed((): IBillRow[] => {
    const snapshot = this.source()?.snapshot;
    if (!snapshot) {
      return [];
    }

    const context =
      this.side === EDocContext.PURCHASE ? snapshot.purchase : snapshot.sales;
    return buildBillRows(context.records, this.side);
  });

  protected readonly filteredRows = computed((): IBillRow[] => {
    const term = this.searchTerm().trim().toLowerCase();
    const group = this.stageGroup();

    return this.rows().filter(
      row =>
        (!group || row.stageGroup === group) &&
        (!term || row.searchText.includes(term))
    );
  });

  private readonly totals = computed(() => summarizeBills(this.rows()));
  protected readonly moneyCards = computed(() =>
    buildBillMoneyCards(this.totals(), this.side)
  );
  protected readonly metricStats = computed(() =>
    buildBillMetricStats(this.totals(), this.side)
  );

  /** The step metrics filter the list in the page. */
  protected readonly stageFilterTarget: IMetricFilterTarget = {
    canApplyMetricFilter: filter => BILL_STAGE_FILTER_FIELD in filter,
    isMetricFilterActive: filter =>
      this.readStageGroup(filter) === this.stageGroup(),
    applyMetricFilter: filter => {
      const group = this.readStageGroup(filter);
      this.tabStage.set(this.stageGroup() === group ? '' : (group ?? ''));
    },
  };

  /** The bill whose PO documents the detail dialog shows ("View"). */
  private readonly detailRow = signal<IBillRow | null>(null);
  protected readonly detailPoId = computed(
    () => this.detailRow()?.poId ?? null
  );

  /** The PO's project: the picked one, or (across every project) the row's own, unfiltered. */
  protected readonly detailTarget = computed(() => {
    const row = this.detailRow();
    if (!row) {
      return null;
    }
    return this.allProjects()
      ? buildBillDetailTarget(row, this.appConfigurationService.projectStatus())
      : (this.documentStatus?.documentTarget() ?? null);
  });

  protected readonly detailSnapshot = computed(() => {
    const poId = this.detailPoId();
    // Across every project the list's own breakdown already holds this PO.
    const snapshot = this.allProjects()
      ? (this.source()?.snapshot ?? null)
      : (this.documentStatus?.snapshotForDetail() ?? null);
    return poId
      ? buildScopedBreakdownSnapshot(snapshot, 'po', poId, this.side)
      : null;
  });

  constructor() {
    // Documents added on the other tabs since the breakdown loaded show at once
    // (not while the first load is still on its way).
    if (!this.allProjects() && this.documentStatus?.breakdown().snapshot) {
      this.documentStatus.refresh();
    }

    // No project picked: load every project (again each time the project is cleared).
    effect(() => {
      if (this.allProjects()) {
        untracked(() => this.documentStatus?.loadAllProjectsBreakdown());
      }
    });

    // A failed load says so, instead of looking like a project with no bills.
    effect(() => {
      const failed = this.source()?.error ?? false;
      untracked(() => {
        if (failed) {
          this.table.setLoadError();
          this.logger.logUserAction('Bills: document breakdown failed to load');
          return;
        }
        this.table.updateTableConfig({ loadFailed: false });
      });
    });
  }

  protected onSearchChange(term: string): void {
    this.tabSearch.set(term);
  }

  protected onHeaderButtonClick(actionName: string): void {
    if (actionName === BILL_HEADER_ACTION.ADD_PO) {
      this.openAddDialog(PO_ACTION_CONFIG_MAP[EButtonActionType.ADD], {});
      return;
    }

    if (actionName === BILL_HEADER_ACTION.ADD_JMC) {
      this.openAddDialog(JMC_ACTION_CONFIG_MAP[EButtonActionType.ADD], {});
    }
  }

  protected onRowActionClick(event: ITableActionClickEvent): void {
    const [row] = event.selectedRows as IBillRow[];
    if (!row) {
      return;
    }

    this.logger.logUserAction('Bill row action', {
      action: event.actionType,
      bill: row.id,
    });

    switch (event.actionType) {
      case EButtonActionType.VIEW:
        this.openDetail(row);
        return;
      case EButtonActionType.ADD_JMC:
        this.openAddDialog(
          JMC_ACTION_CONFIG_MAP[EButtonActionType.ADD],
          {
            poId: row.poId,
          },
          row
        );
        return;
      case EButtonActionType.ADD_REPORT:
        this.openAddDialog(
          REPORT_ACTION_CONFIG_MAP[EButtonActionType.ADD],
          {
            jmcId: row.jmcId,
          },
          row
        );
        return;
      case EButtonActionType.ADD_INVOICE: {
        const jmcId = row.advance?.invoiceJmcId ?? row.jmcId;
        this.openAddDialog(
          INVOICE_ACTION_CONFIG_MAP[EButtonActionType.ADD],
          { jmcId },
          // From an advance: the JMC the invoice is for.
          (row.advance
            ? this.rows().find(bill => bill.jmcId === jmcId)
            : undefined) ?? row
        );
        return;
      }
      case EButtonActionType.SETTLE_ADVANCE:
        this.openSettleAdvance(row);
        return;
      case EButtonActionType.CLOSE_ADVANCE:
        this.openCloseAdvance(row);
        return;
      case EButtonActionType.RECORD_ADVANCE_RECEIPT:
        this.openAdvanceDialog(
          EButtonActionType.RECORD_ADVANCE_RECEIPT,
          ADVANCE_PAYMENT_ACTION_CONFIG_MAP[
            EButtonActionType.RECORD_ADVANCE_RECEIPT
          ],
          row
        );
        return;
      case EButtonActionType.RECORD_RECEIPT:
        this.openAddDialog(
          getBankTransferActionConfigMap(this.side)[EButtonActionType.ADD],
          { invoiceId: row.invoiceId, presetTransferAmount: row.balance },
          row
        );
        return;
      case EButtonActionType.BOOK_PAYMENT:
        this.openAddDialog(
          BOOK_PAYMENT_ACTION_CONFIG_MAP[EButtonActionType.ADD],
          {
            invoiceId: row.invoiceId,
            presetPaymentAmount: row.toBook,
            presetBookingDateToday: true,
          },
          row
        );
        return;
      case EButtonActionType.VERIFY_GST:
      case EButtonActionType.SETTLE_GST:
        this.openGstStep(row, event.actionType);
        return;
      case EButtonActionType.RECORD_TDS_CHALLAN:
      case EButtonActionType.VERIFY_TDS:
        this.openTdsStep(row, event.actionType);
        return;
      case EButtonActionType.TRANSFER:
        this.openAddDialog(
          getBankTransferActionConfigMap(this.side)[EButtonActionType.ADD],
          row.advance
            ? {
                presetPaymentType: EPaymentTypeFilter.ADVANCE,
                presetAdvanceNumber: row.advance.advanceNumber,
              }
            : { invoiceId: row.invoiceId },
          row
        );
        return;
      default:
        return;
    }
  }

  protected onDetailVisibleChange(visible: boolean): void {
    if (!visible) {
      this.detailRow.set(null);
    }
  }

  /** The PO's documents, without filtering the list to its project. */
  private openDetail(row: IBillRow): void {
    this.detailRow.set(row);
  }

  /**
   * The add forms of the other tabs. Opened on a row, its project and documents are shown on top
   * and the form asks only for the rest; the list reloads once one is saved.
   */
  private openAddDialog(
    config: IDialogActionConfig,
    inputs: Record<string, unknown>,
    row?: IBillRow
  ): void {
    this.confirmationDialogService.showConfirmationDialog(
      EButtonActionType.ADD,
      config,
      row ? buildBillRecordDetail(row) : null,
      false,
      !!row,
      {
        ...inputs,
        hideKnownFields: !!row,
        docContext: this.side,
        projectName: row?.projectId ?? this.workspaceContext.activeProjectId(),
        onSuccess: () => this.documentStatus?.refresh(),
      }
    );
  }

  /**
   * The invoice list's settle form. From an advance it is picked and the PO's invoices are
   * offered; from an invoice its PO's advances are offered (picked when there is only one).
   */
  private openSettleAdvance(row: IBillRow): void {
    const { advance, settleAdvanceIds } = row;
    const config = INVOICE_ACTION_CONFIG_MAP[EButtonActionType.SETTLE_ADVANCE];
    if (advance) {
      this.openRecordDialog(
        EButtonActionType.SETTLE_ADVANCE,
        {
          ...config,
          dialogConfig: {
            ...config.dialogConfig,
            message: BILL_SETTLE_FROM_ADVANCE_MESSAGE,
          },
        },
        buildBillRecordDetail(row),
        {
          selectedRecord: [],
          invoiceOptions: advance.invoiceOptions,
          presetAdvanceId: advance.id,
        }
      );
      return;
    }
    if (!row.invoiceId || !row.jmcId) {
      return;
    }

    this.loadRecord(
      this.invoiceService.getInvoiceList({ jmcId: row.jmcId }),
      BILL_RECORD_LOADER.invoice(row.invoiceNumber),
      ({ records }) => {
        const invoice = records.find(({ id }) => id === row.invoiceId);
        if (!invoice) {
          this.notificationService.error(BILL_RECORD_LOADER.failed);
          return;
        }
        const amountsTemplate = this.invoiceDialogAmountsTpl();
        this.openRecordDialog(
          EButtonActionType.SETTLE_ADVANCE,
          {
            ...config,
            ...(amountsTemplate
              ? {
                  detailViewCustomTemplates: {
                    invoiceDialogAmounts: amountsTemplate,
                  },
                }
              : {}),
          },
          withBillDocuments(buildInvoiceRecordDetail(invoice), row),
          {
            selectedRecord: [invoice],
            presetAdvanceId:
              settleAdvanceIds.length === 1 ? settleAdvanceIds[0] : undefined,
          }
        );
      }
    );
  }

  /** The Advance tab's "Close Balance" form: refund, or loss (vendor) / retained (contractor). */
  private openCloseAdvance(row: IBillRow): void {
    const config =
      ADVANCE_PAYMENT_ACTION_CONFIG_MAP[EButtonActionType.CLOSE_ADVANCE];
    this.openAdvanceDialog(
      EButtonActionType.CLOSE_ADVANCE,
      {
        ...config,
        dialogConfig: {
          ...config.dialogConfig,
          message: ADVANCE_SIDE_TEXT[this.side].closeIntro,
        },
      },
      row
    );
  }

  /** A dialog on the row's advance, with the advance on top as in the Advance tab. */
  private openAdvanceDialog(
    actionType: EButtonActionType,
    config: IDialogActionConfig,
    row: IBillRow
  ): void {
    const { advance } = row;
    if (!advance) {
      return;
    }
    this.loadRecord(
      this.advancePaymentService.getAdvancePaymentDetailById(advance.id),
      BILL_RECORD_LOADER.advance(advance.advanceNumber),
      record =>
        this.openRecordDialog(
          actionType,
          config,
          withBillDocuments(buildAdvancePaymentRecordDetail(record), row),
          { selectedRecord: [record] }
        )
    );
  }

  /** Fetches the record a dialog is about, behind the full-page loader. */
  private loadRecord<T>(
    request: Observable<T>,
    loader: IBillLoader,
    open: (record: T) => void,
    errorMessage: string = BILL_RECORD_LOADER.failed
  ): void {
    this.loadingService.show(loader);
    request
      .pipe(
        finalize(() => this.loadingService.hide()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: open,
        error: () => this.notificationService.error(errorMessage),
      });
  }

  /** Another tab's dialog, with its record on top; the list reloads once it is saved. */
  private openRecordDialog(
    actionType: EButtonActionType,
    config: IDialogActionConfig,
    recordDetail: IDataViewDetailsWithEntity,
    inputs: Record<string, unknown>
  ): void {
    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      config,
      recordDetail,
      false,
      true,
      {
        ...inputs,
        onSuccess: () => this.documentStatus?.refresh(),
      }
    );
  }

  /** Verify / settle the invoice's GST with the GST register's own dialog. */
  private openGstStep(row: IBillRow, action: string): void {
    if (!row.invoiceId) {
      return;
    }
    const verify = action === EButtonActionType.VERIFY_GST;
    const registerAction = verify
      ? EButtonActionType.APPROVE
      : EButtonActionType.PAID;

    this.loadRecord(
      this.gstService.getGstEntryList({ invoiceId: row.invoiceId }),
      {
        title: BILL_TAX_LOADER.GST_TITLE,
        message: BILL_TAX_LOADER.message(row.invoiceNumber),
      },
      ({ records }) => {
        const entries = records.filter(entry =>
          verify ? !entry.isVerified : !getGstSettleDisableReason(entry)
        );
        this.openTaxDialog(
          registerAction,
          getGstActionConfig(registerAction, this.side),
          entries,
          entries[0]
            ? withBillDocuments(buildGstEntryRecordDetail(entries[0]), row)
            : null,
          BILL_TAX_MESSAGE.GST_NONE
        );
      },
      BILL_TAX_MESSAGE.LOAD_FAILED
    );
  }

  /** Record the challan / verify the invoice's TDS with the TDS register's own dialog. */
  private openTdsStep(row: IBillRow, action: string): void {
    if (!row.invoiceId) {
      return;
    }
    const challan = action === EButtonActionType.RECORD_TDS_CHALLAN;
    const registerAction = challan
      ? EButtonActionType.PAID
      : EButtonActionType.APPROVE;

    this.loadRecord(
      this.tdsService.getTdsEntryList({ invoiceId: row.invoiceId }),
      {
        title: BILL_TAX_LOADER.TDS_TITLE,
        message: BILL_TAX_LOADER.message(row.invoiceNumber),
      },
      ({ records }) => {
        const entries = records.filter(entry =>
          challan
            ? !getTdsChallanDisableReason(entry)
            : !getTdsVerifyDisableReason(entry)
        );
        this.openTaxDialog(
          registerAction,
          getTdsActionConfig(registerAction, this.side),
          entries,
          entries[0]
            ? withBillDocuments(buildTdsEntryRecordDetail(entries[0]), row)
            : null,
          BILL_TAX_MESSAGE.TDS_NONE
        );
      },
      BILL_TAX_MESSAGE.LOAD_FAILED
    );
  }

  /**
   * The register dialog on the invoice's entries, with the entry (party, invoice, amounts) on top
   * as in the register; the list reloads once it is saved.
   */
  private openTaxDialog(
    actionType: EButtonActionType,
    config: IDialogActionConfig | undefined,
    entries: unknown[],
    recordDetail: IDataViewDetailsWithEntity | null,
    emptyMessage: string
  ): void {
    if (!config || !recordDetail) {
      this.notificationService.error(emptyMessage);
      return;
    }

    this.openRecordDialog(actionType, config, recordDetail, {
      selectedRecord: entries,
    });
  }

  private readStageGroup(filter: TMetricFilter): EBillStageGroup | null {
    const value = filter[BILL_STAGE_FILTER_FIELD];
    return typeof value === 'string' ? (value as EBillStageGroup) : null;
  }
}
