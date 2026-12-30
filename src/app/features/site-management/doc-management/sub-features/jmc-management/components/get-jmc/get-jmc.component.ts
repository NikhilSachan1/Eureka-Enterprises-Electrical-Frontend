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
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { APP_CONFIG } from '@core/config';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { LoggerService } from '@core/services';
import {
  AppConfigurationService,
  ConfirmationDialogService,
  DrawerService,
  GalleryService,
  LoadingService,
  NotificationService,
  TableServerSideParamsBuilderService,
  TableService,
} from '@shared/services';
import {
  EButtonActionType,
  EDataType,
  IAttachmentsGetResponseDto,
  IDataViewDetails,
  IDataViewDetailsWithEntity,
  IEnhancedTable,
  IPageHeaderConfig,
  ITableActionClickEvent,
} from '@shared/types';
import { TableLazyLoadEvent } from 'primeng/table';
import {
  JMC_ACTION_CONFIG_MAP,
  createJmcTableEnhancedConfig,
} from '../../config';
import { AuthService } from '@features/auth-management/services/auth.service';
import {
  IJmcGetBaseResponseDto,
  IJmcGetFormDto,
  IJmcGetResponseDto,
} from '../../types/jmc.dto';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, finalize, Subject, switchMap } from 'rxjs';
import { JmcService } from '../../services/jmc.service';
import { IJmc } from '../../types/jmc.interface';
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
import { GetJmcDetailComponent } from '../get-jmc-detail/get-jmc-detail.component';
import { getMappedValueFromArrayOfObjects } from '@shared/utility';
import { UnlockRequestComponent } from '@features/site-management/doc-management/shared/components/unlock-request/unlock-request.component';
import { DocWorkspaceContextComponent } from '@features/site-management/doc-management/shared/components/doc-workspace-context/doc-workspace-context.component';
import { WorkspaceDocumentStatusCellComponent } from '@features/site-management/project-management/components/workspace-document-status-cell/workspace-document-status-cell.component';
import { ProjectWorkspaceContextService } from '@features/site-management/project-management/services/project-workspace-context.service';
import { ProjectWorkspaceDocumentStatusService } from '@features/site-management/project-management/services/project-workspace-document-status.service';
import { ensureWorkspaceTableBreakdown } from '@features/site-management/project-management/utility/workspace-table-document-status.util';
import { DocReferenceComponent } from '@features/site-management/doc-management/shared/components/doc-reference/doc-reference.component';
import { DocReferenceHierarchy } from '@features/site-management/doc-management/shared/utils/doc-reference-hierarchy.builder';

import { WorkspaceDocMetricsComponent } from '@features/site-management/doc-management/shared/components/workspace-doc-metrics/workspace-doc-metrics.component';
import { formatDocParties } from '@features/site-management/doc-management/shared/utils/doc-party-name.util';

@Component({
  selector: 'app-get-jmc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SearchFilterComponent,
    WorkspaceDocMetricsComponent,
    PageHeaderComponent,
    DataTableComponent,
    UnlockRequestComponent,
    DocReferenceComponent,
    DocWorkspaceContextComponent,
    WorkspaceDocumentStatusCellComponent,
  ],
  templateUrl: './get-jmc.component.html',
  styleUrl: './get-jmc.component.scss',
})
export class GetJmcComponent implements OnInit {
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
  private readonly jmcService = inject(JmcService);
  private readonly galleryService = inject(GalleryService);
  private readonly loadingService = inject(LoadingService);
  private readonly notificationService = inject(NotificationService);
  private readonly route = inject(ActivatedRoute);
  private readonly appConfigurationService = inject(AppConfigurationService);
  private readonly authService = inject(AuthService);
  private readonly workspaceContext = inject(ProjectWorkspaceContextService);
  private readonly workspaceDocumentStatus = inject(
    ProjectWorkspaceDocumentStatusService,
    { optional: true }
  );

  protected readonly docRouteContext = signal<EDocContext | undefined>(
    undefined
  );
  protected readonly searchTerm = signal<string>('');
  /** The list's own approval status filter; its tiles in the metrics filter it too. */
  protected readonly approvalFilter = createDocApprovalFilter();
  /** Search box + approval status, in the list's own search & filter bar. */
  protected readonly listFilterConfig = buildDocListSearchFilterConfig(
    'Search by JMC or PO Number',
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
        untracked(() => this.loadJmcList());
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
      createJmcTableEnhancedConfig(loggedInUserId)
    );

    this.loadTrigger$
      .pipe(
        switchMap(() => {
          this.table.setLoading(true);
          return this.jmcService.getJmcList(this.prepareParamData()).pipe(
            finalize(() => this.table.setLoading(false)),
            catchError(error => {
              this.table.setLoadError();
              this.logger.logUserAction('Failed to load JMC records', error);
              return EMPTY;
            })
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IJmcGetResponseDto) => {
          const { records, totalRecords } = response;
          this.appConfigurationService.runAfterTouchedConfiguration(
            () => this.mapTableData(records),
            mappedData => this.table.setData(mappedData)
          );
          this.table.updateTableConfig({ totalRecords });
          ensureWorkspaceTableBreakdown(this.workspaceDocumentStatus, records);
          this.logger.logUserAction('JMC records loaded successfully');
        },
      });
  }

  private loadJmcList(): void {
    this.loadTrigger$.next();
  }

  private prepareParamData(): IJmcGetFormDto {
    const base =
      this.tableServerSideFilterAndSortService.buildQueryParams<IJmcGetFormDto>(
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
    this.loadJmcList();
  }

  private mapTableData(response: IJmcGetBaseResponseDto[]): IJmc[] {
    return response.map((record: IJmcGetBaseResponseDto) => {
      return {
        id: record.id,
        docWorkspaceContext: {
          companyName: record.site.company.name,
          partyName: formatDocParties(record.contractor, record.vendor),
          projectName: record.site.name,
          siteLocationSubtitle: `${record.site.city}, ${record.site.state}`,
        },
        jmcDate: record.jmcDate,
        jmcNumber: record.jmcNumber ?? 'No JMC',
        po: record.po,
        fileKey: record.fileKey,
        fileKeys: record.fileKey ? [record.fileKey] : [],
        jmcDocKeys: record.isSystemGenerated ? [record.id] : [],
        approvalStatus: getMappedValueFromArrayOfObjects(
          this.appConfigurationService.projectDocumentApprovalStatuses(),
          record.approvalStatus
        ),
        isLocked: record.isLocked,
        unlockRequestedAt: record.unlockRequestedAt,
        unlockRequestedByUser: record.unlockRequestedByUser,
        unlockReason: record.unlockReason,
        contractor: record.contractor,
        documentReferenceHierarchy: DocReferenceHierarchy.forJmc(
          record.po.poNumber
        ),
        originalRawData: record,
      } satisfies IJmc;
    });
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadJmcList();
  }

  protected onHeaderButtonClick(actionName: string): void {
    if (actionName === 'addJmc') {
      this.openAddJmcDialog();
      return;
    }

    if (actionName === 'generateJmc') {
      this.openGenerateJmcDialog();
    }
  }

  private openAddJmcDialog(): void {
    this.confirmationDialogService.showConfirmationDialog(
      EButtonActionType.ADD,
      JMC_ACTION_CONFIG_MAP[EButtonActionType.ADD],
      null,
      false,
      false,
      {
        docContext: this.docRouteContext(),
        projectName: this.workspaceContext.activeProjectId(),
        onSuccess: () => {
          this.loadJmcList();
        },
      }
    );
  }

  private openGenerateJmcDialog(): void {
    this.confirmationDialogService.showConfirmationDialog(
      EButtonActionType.GENERATE,
      JMC_ACTION_CONFIG_MAP[EButtonActionType.GENERATE],
      null,
      false,
      false,
      {
        docContext: this.docRouteContext(),
        projectName: this.workspaceContext.activeProjectId(),
        isSystemGenerated: true,
        onSuccess: () => {
          this.loadJmcList();
        },
      }
    );
  }

  protected handleJmcTableActionClick(
    event: ITableActionClickEvent<IJmcGetBaseResponseDto>
  ): void {
    const { actionType, selectedRows } = event;
    const [selectedFirstRow] = selectedRows;

    if (actionType === EButtonActionType.VIEW) {
      this.showJmcDetailsDrawer(selectedFirstRow);
      return;
    }

    const dynamicComponentInputs: Record<string, unknown> = {
      selectedRecord: selectedRows,
      onSuccess: () => {
        this.loadJmcList();
      },
    };

    const showRecordSummary = actionType !== EButtonActionType.EDIT;
    const recordDetail = showRecordSummary
      ? this.prepareJmcRecordDetail(selectedFirstRow)
      : null;

    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      JMC_ACTION_CONFIG_MAP[actionType],
      recordDetail,
      false,
      showRecordSummary,
      dynamicComponentInputs
    );
  }

  private prepareJmcRecordDetail(
    selectedRow: IJmcGetBaseResponseDto
  ): IDataViewDetailsWithEntity {
    const entryData: IDataViewDetails['entryData'] = [
      {
        label: 'JMC Date',
        value: selectedRow.jmcDate,
        type: EDataType.DATE,
        format: APP_CONFIG.DATE_FORMATS.DEFAULT,
      },
      {
        label: 'Signed copy',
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
        subtitle: selectedRow.jmcNumber ?? 'No JMC',
      },
    };
  }

  private showJmcDetailsDrawer(rowData: IJmcGetBaseResponseDto): void {
    this.logger.logUserAction('Opening JMC details drawer', rowData);

    this.drawerService.showDrawer(GetJmcDetailComponent, {
      header: `JMC Details`,
      subtitle: `Detailed view of JMC`,
      componentData: {
        jmc: rowData,
      },
    });
  }

  protected openJmcDoc(jmcId: string): void {
    this.loadingService.show({
      title: 'Loading JMC DOC',
      message: 'Fetching the JMC document. Please wait…',
    });

    this.jmcService
      .getJmcPdf(jmcId)
      .pipe(
        finalize(() => {
          this.loadingService.hide();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IAttachmentsGetResponseDto) => {
          this.galleryService.show([
            {
              mediaKey: response.key,
              actualMediaUrl: response.url,
            },
          ]);
        },
        error: error => {
          this.logger.logUserAction('Failed to load JMC PDF', error);
          this.notificationService.error(
            'Could not load the JMC document. Please try again.'
          );
        },
      });
  }

  protected handleAttachmentClick(row: Record<string, unknown>): void {
    const jmc = row as unknown as IJmc;
    if (!jmc.id) {
      return;
    }
    this.openJmcDoc(jmc.id);
  }

  private getPageHeaderConfig(): IPageHeaderConfig {
    const headerButtonConfig: IPageHeaderConfig['headerButtonConfig'] = [
      {
        ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_1,
        label: 'Add JMC',
        showInEmptyState: true,
        actionName: 'addJmc',
        permission: [APP_PERMISSION.JMC_DOC.ADD],
      },
    ];

    if (this.docRouteContext() === EDocContext.SALES) {
      headerButtonConfig.push({
        ...COMMON_PAGE_HEADER_ACTIONS.PAGE_HEADER_BUTTON_2,
        label: 'Generate JMC',
        actionName: 'generateJmc',
        permission: [APP_PERMISSION.JMC_DOC.GENERATE_JMC_DOC],
      });
    }

    return {
      title: '',
      subtitle: '',
      showHeaderButton: true,
      showGoBackButton: false,
      showNotificationBell: false,
      embedded: true,
      groupHeaderButtons: true,
      headerButtonConfig,
    };
  }
}
