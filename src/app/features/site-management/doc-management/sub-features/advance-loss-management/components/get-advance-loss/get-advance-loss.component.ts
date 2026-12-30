import { formatDocParty } from '@features/site-management/doc-management/shared/utils/doc-party-name.util';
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
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { TableLazyLoadEvent } from 'primeng/table';
import { catchError, EMPTY, finalize, Subject, switchMap } from 'rxjs';
import { APP_CONFIG } from '@core/config';
import { LoggerService } from '@core/services';
import {
  ConfirmationDialogService,
  TableServerSideParamsBuilderService,
  TableService,
} from '@shared/services';
import {
  EDataType,
  IDataViewDetailsWithEntity,
  IEnhancedTable,
  ITableActionClickEvent,
} from '@shared/types';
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
import { DocWorkspaceContextComponent } from '@features/site-management/doc-management/shared/components/doc-workspace-context/doc-workspace-context.component';
import { DocReferenceComponent } from '@features/site-management/doc-management/shared/components/doc-reference/doc-reference.component';
import { DocAmountComponent } from '@features/site-management/doc-management/shared/components/doc-amount/doc-amount.component';
import { WorkspaceDocMetricsComponent } from '@features/site-management/doc-management/shared/components/workspace-doc-metrics/workspace-doc-metrics.component';
import { DatePipe } from '@angular/common';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { ProjectWorkspaceContextService } from '@features/site-management/project-management/services/project-workspace-context.service';
import {
  ADVANCE_LOSS_ACTION_CONFIG_MAP,
  createAdvanceLossTableEnhancedConfig,
} from '../../config';
import { AdvanceLossService } from '../../services/advance-loss.service';
import {
  IAdvanceLossGetBaseResponseDto,
  IAdvanceLossGetFormDto,
  IAdvanceLossGetResponseDto,
} from '../../types/advance-loss.dto';
import { mapAdvanceLossRow } from '../../utils/advance-loss-table-row.util';

/** Advance balances booked as loss: the Loss sub-tab of Advance Payment, with approval. */
@Component({
  selector: 'app-get-advance-loss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SearchFilterComponent,
    DataTableComponent,
    DocWorkspaceContextComponent,
    DocReferenceComponent,
    DocAmountComponent,
    WorkspaceDocMetricsComponent,
    DatePipe,
  ],
  templateUrl: './get-advance-loss.component.html',
  styleUrl: './get-advance-loss.component.scss',
})
export class GetAdvanceLossComponent implements OnInit {
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dataTableService = inject(TableService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly paramsBuilder = inject(TableServerSideParamsBuilderService);
  private readonly advanceLossService = inject(AdvanceLossService);
  private readonly workspaceContext = inject(ProjectWorkspaceContextService);
  private readonly route = inject(ActivatedRoute);

  protected readonly APP_CONFIG = APP_CONFIG;
  protected readonly EDocContext = EDocContext;
  protected readonly searchTerm = signal<string>('');
  /** The list's own approval status filter; its tiles in the metrics filter it too. */
  protected readonly approvalFilter = createDocApprovalFilter();
  /** Search box + approval status, in the list's own search & filter bar. */
  protected readonly listFilterConfig = buildDocListSearchFilterConfig(
    'Search by Advance No. / PO No.',
    [DOC_APPROVAL_FILTER_FIELD_CONFIG]
  );
  protected readonly listFilterScope = DOC_LIST_SEARCH_FILTER_SCOPE;
  /** Opened from a document chain link: that document in the search box. */
  protected readonly listFilterPrefill = computed(
    (): Record<string, unknown> =>
      this.searchTerm() ? { [DOC_LIST_SEARCH_FIELD]: this.searchTerm() } : {}
  );
  /** PURCHASE: vendor advance lost. SALE: contractor advance retained. */
  protected readonly docRouteContext = signal<EDocContext>(
    EDocContext.PURCHASE
  );

  protected table!: IEnhancedTable;
  private tableFilterData?: TableLazyLoadEvent;
  private readonly loadTrigger$ = new Subject<void>();

  constructor() {
    effect(() => {
      this.workspaceContext.filterSubmitVersion();
      // Untracked: the load reads and writes table signals.
      if (this.tableFilterData) {
        untracked(() => this.loadList());
      }
    });
  }

  ngOnInit(): void {
    const docContext = this.route.parent?.snapshot.data['docContext'] as
      | EDocContext
      | undefined;
    if (docContext) {
      this.docRouteContext.set(docContext);
    }
    this.table = this.dataTableService.createTable(
      createAdvanceLossTableEnhancedConfig(this.docRouteContext())
    );

    this.loadTrigger$
      .pipe(
        switchMap(() => {
          this.table.setLoading(true);
          return this.advanceLossService
            .getAdvanceLossList(this.prepareParamData())
            .pipe(
              finalize(() => this.table.setLoading(false)),
              catchError(error => {
                this.table.setLoadError();
                this.logger.logUserAction(
                  'Failed to load advance losses',
                  error
                );
                return EMPTY;
              })
            );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IAdvanceLossGetResponseDto) => {
          this.table.setData(response.records.map(mapAdvanceLossRow));
          this.table.updateTableConfig({
            totalRecords: response.totalRecords,
          });
        },
      });
  }

  private loadList(): void {
    this.loadTrigger$.next();
  }

  private prepareParamData(): IAdvanceLossGetFormDto {
    const base = this.tableFilterData
      ? this.paramsBuilder.buildQueryParams<IAdvanceLossGetFormDto>(
          this.tableFilterData,
          this.table.getHeaders()
        )
      : {};
    const { search: workspaceSearch, ...workspaceFilters } =
      this.workspaceContext.filters();

    return {
      ...workspaceFilters,
      ...this.approvalFilter.params(),
      ...base,
      // Only this side's rows: vendor loss and contractor retained share the table.
      docType: this.docRouteContext(),
      ...(workspaceSearch ? { poNumber: workspaceSearch } : {}),
      ...(this.searchTerm() ? { search: this.searchTerm() } : {}),
    };
  }

  /** Search & filter bar applied (or reset, with no values): load the list for it. */
  protected onListFilterSubmit(values: Record<string, unknown>): void {
    this.searchTerm.set(readDocListSearch(values));
    this.approvalFilter.apply(values);
    this.loadList();
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadList();
  }

  protected handleTableActionClick(
    event: ITableActionClickEvent<IAdvanceLossGetBaseResponseDto>
  ): void {
    const { actionType, selectedRows } = event;
    const [row] = selectedRows;
    const config = ADVANCE_LOSS_ACTION_CONFIG_MAP[actionType];
    if (!row || !config) {
      this.logger.error('Advance loss row action: no row or no dialog');
      return;
    }

    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      config,
      this.prepareRecordDetail(row),
      false,
      true,
      {
        selectedRecord: selectedRows,
        onSuccess: () => this.loadList(),
      }
    );
  }

  private prepareRecordDetail(
    row: IAdvanceLossGetBaseResponseDto
  ): IDataViewDetailsWithEntity {
    return {
      details: [
        {
          status: { approvalStatus: row.approvalStatus },
          entryData: [
            { label: 'Advance No.', value: row.advance?.advanceNumber ?? '—' },
            { label: 'PO Number', value: row.po?.poNumber ?? '—' },
            {
              label: 'Amount',
              value: row.amount,
              type: EDataType.CURRENCY,
              format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
            },
            {
              label: 'Date',
              value: row.lossDate,
              type: EDataType.DATE,
              format: APP_CONFIG.DATE_FORMATS.DEFAULT,
            },
            { label: 'Reason', value: row.remarks ?? '—' },
            {
              label: 'Proof',
              value: row.fileKey ? [row.fileKey] : [],
              type: EDataType.ATTACHMENTS,
            },
          ],
        },
      ],
      entity: {
        name:
          formatDocParty(row.vendor ?? row.contractor) ??
          (row.partyType === EDocContext.SALES
            ? 'Advance retained'
            : 'Advance loss'),
        subtitle: row.advance?.advanceNumber ?? row.id,
      },
    };
  }
}
