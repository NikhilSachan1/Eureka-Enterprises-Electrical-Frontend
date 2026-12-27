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
import { LoggerService } from '@core/services';
import {
  ConfirmationDialogService,
  DrawerService,
  NotificationService,
  TableServerSideParamsBuilderService,
  TableService,
} from '@shared/services';
import {
  EButtonActionType,
  EDataType,
  IDataViewDetails,
  IDataViewDetailsWithEntity,
  IEnhancedTable,
  IInputFieldsConfig,
  IPageHeaderConfig,
  ITableActionClickEvent,
} from '@shared/types';
import type { IDocAmountSegment } from '@features/site-management/doc-management/shared/types/doc-amount.interface';
import { TableLazyLoadEvent } from 'primeng/table';
import { APP_CONFIG } from '@core/config';
import {
  createTdsEntryTableEnhancedConfig,
  getTdsActionConfig,
  getTdsIsVerifiedFilterFieldConfig,
  getTdsChallanFilterFieldConfig,
} from '../../config';
import {
  ITdsEntryGetBaseResponseDto,
  ITdsEntryGetFormDto,
  ITdsEntryGetResponseDto,
} from '../../types/tds.dto';
import { ITdsEntry } from '../../types/tds.interface';
import { ActivatedRoute } from '@angular/router';
import {
  injectHeaderFilterQueryParams,
  selectOptionValues,
} from '@features/site-management/doc-management/shared/utils/header-filter-query-params.util';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, finalize, Subject, switchMap } from 'rxjs';
import { TdsService } from '../../services/tds.service';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { DocAmountComponent } from '@features/site-management/doc-management/shared/components/doc-amount/doc-amount.component';
import { DocReferenceComponent } from '@features/site-management/doc-management/shared/components/doc-reference/doc-reference.component';
import { DocWorkspaceContextComponent } from '@features/site-management/doc-management/shared/components/doc-workspace-context/doc-workspace-context.component';
import { ProjectWorkspaceContextService } from '@features/site-management/project-management/services/project-workspace-context.service';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import {
  formatTaxRateLabel,
  formatTaxRateSuffix,
  getBulkSelectionMismatchReason,
  getTdsDepositLabel,
  getTdsVerifyPortalName,
  getVerificationLabel,
} from '@features/site-management/doc-management/shared/utils/tax-register-status.util';
import {
  buildTdsDocumentReference,
  resolveTdsInvoiceReference,
} from '../../utils/tds-invoice-reference.util';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { GetTdsEntryDetailComponent } from '../get-tds-entry-detail/get-tds-entry-detail.component';

import { WorkspaceDocMetricsComponent } from '@features/site-management/doc-management/shared/components/workspace-doc-metrics/workspace-doc-metrics.component';
import { EDocAmountTone } from '@features/site-management/doc-management/shared/types/doc-amount.types';
import { formatDocParty } from '@features/site-management/doc-management/shared/utils/doc-party-name.util';

@Component({
  selector: 'app-get-tds-entry',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    WorkspaceDocMetricsComponent,
    PageHeaderComponent,
    InputFieldComponent,
    DataTableComponent,
    DocReferenceComponent,
    DocWorkspaceContextComponent,
    DocAmountComponent,
  ],
  templateUrl: './get-tds-entry.component.html',
  styleUrl: './get-tds-entry.component.scss',
})
export class GetTdsEntryComponent implements OnInit {
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dataTableService = inject(TableService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly drawerService = inject(DrawerService);
  private readonly notificationService = inject(NotificationService);
  private readonly tableServerSideFilterAndSortService = inject(
    TableServerSideParamsBuilderService
  );
  private readonly tdsService = inject(TdsService);
  private readonly workspaceContext = inject(ProjectWorkspaceContextService);
  private readonly route = inject(ActivatedRoute);

  /** Contractor (sales) or vendor (purchase) side, from the parent workspace tab. */
  protected readonly docContext =
    (this.route.parent?.snapshot.data['docContext'] as
      | EDocContext
      | undefined) ?? null;

  protected readonly isVerifiedFilterFieldConfig: IInputFieldsConfig =
    getTdsIsVerifiedFilterFieldConfig(this.docContext);
  protected readonly isSalesSide = this.docContext === EDocContext.SALES;
  /** Page-header filters live in the URL, so refresh / shared links keep them. */
  private readonly headerParams = injectHeaderFilterQueryParams();
  protected readonly selectedIsVerified = signal<string | undefined>(
    this.headerParams.read(
      'tdsVerified',
      selectOptionValues(this.isVerifiedFilterFieldConfig)
    )
  );
  protected readonly challanFilterFieldConfig: IInputFieldsConfig =
    getTdsChallanFilterFieldConfig(this.docContext);
  /** Contractor TDS has no challan, so the challan filter is ignored on that side. */
  protected readonly selectedChallanStatus = signal<string | undefined>(
    this.isSalesSide
      ? undefined
      : this.headerParams.read(
          'tdsChallan',
          selectOptionValues(this.challanFilterFieldConfig)
        )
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
        untracked(() => this.loadTdsEntryList());
      }
    });
  }

  ngOnInit(): void {
    this.table = this.dataTableService.createTable(
      createTdsEntryTableEnhancedConfig(this.docContext)
    );

    this.loadTrigger$
      .pipe(
        switchMap(() => {
          this.table.setLoading(true);
          return this.tdsService.getTdsEntryList(this.prepareParamData()).pipe(
            finalize(() => this.table.setLoading(false)),
            catchError(error => {
              this.table.setLoadError();
              this.logger.logUserAction(
                'Failed to load TDS register entries',
                error
              );
              return EMPTY;
            })
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: ITdsEntryGetResponseDto) => {
          const { records, totalRecords } = response;
          this.table.setData(this.mapTableData(records));
          this.table.updateTableConfig({ totalRecords });
          this.logger.logUserAction('TDS register entries loaded successfully');
        },
      });
  }

  protected docTdsAmountSegments(row: ITdsEntry): IDocAmountSegment[] {
    return [
      {
        dataType: EDataType.CURRENCY,
        label: 'Taxable',
        tone: EDocAmountTone.TAXABLE,
        value: row.taxableAmount,
      },
      {
        dataType: EDataType.CURRENCY,
        label: 'TDS',
        tone: EDocAmountTone.DEDUCTION,
        value: row.tdsAmount,
        suffix: row.tdsRateSuffix,
      },
    ];
  }

  private loadTdsEntryList(): void {
    this.loadTrigger$.next();
  }

  private prepareParamData(): ITdsEntryGetFormDto {
    const base =
      this.tableServerSideFilterAndSortService.buildQueryParams<ITdsEntryGetFormDto>(
        this.tableFilterData,
        this.table.getHeaders()
      );

    return {
      ...this.workspaceContext.filters(),
      ...base,
      ...(this.docContext ? { partyType: this.docContext } : {}),
      ...(this.selectedIsVerified()
        ? {
            verificationStatus:
              this.selectedIsVerified() === 'true' ? true : false,
          }
        : {}),
      ...(this.selectedChallanStatus()
        ? {
            challanStatus:
              this.selectedChallanStatus() as ITdsEntryGetFormDto['challanStatus'],
          }
        : {}),
    };
  }

  protected onChallanStatusFilterChange(value: unknown): void {
    this.selectedChallanStatus.set(
      typeof value === 'string' && value.length > 0 ? value : undefined
    );
    this.headerParams.write({ tdsChallan: this.selectedChallanStatus() });
    this.loadTdsEntryList();
  }

  protected onIsVerifiedFilterChange(value: unknown): void {
    this.selectedIsVerified.set(
      value === 'true' || value === 'false' ? value : undefined
    );
    this.headerParams.write({ tdsVerified: this.selectedIsVerified() });
    this.loadTdsEntryList();
  }

  private mapTableData(response: ITdsEntryGetBaseResponseDto[]): ITdsEntry[] {
    return response.map(record => {
      const invoiceRef = resolveTdsInvoiceReference(record);

      return {
        id: record.id,
        partyType: record.partyType,
        invoiceDate: invoiceRef.invoiceDate ?? '',
        taxableAmount: record.taxableAmount,
        tdsAmount: record.tdsAmount,
        tdsRateSuffix: formatTaxRateSuffix(
          invoiceRef.tdsPercentage,
          record.tdsAmount,
          record.taxableAmount
        ),
        verificationStatusLabel: getVerificationLabel(record.isVerified),
        depositStatusLabel: getTdsDepositLabel(record),
        verifyFileKeys: record.verifyFileKey ? [record.verifyFileKey] : [],
        docWorkspaceContext: {
          companyName: record.site.company.name,
          partyName:
            (record.partyType === EDocContext.SALES
              ? formatDocParty(record.contractor)
              : formatDocParty(record.vendor)) ?? '—',
          partyType:
            record.partyType === EDocContext.SALES ? 'Contractor' : 'Vendor',
          projectName: record.site.name,
          siteLocationSubtitle: `${record.site.city}, ${record.site.state}`,
        },
        documentReferenceHierarchy: buildTdsDocumentReference(invoiceRef),
        originalRawData: record,
      } satisfies ITdsEntry;
    });
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadTdsEntryList();
  }

  protected handleTdsEntryTableActionClick(
    event: ITableActionClickEvent<ITdsEntryGetBaseResponseDto>,
    isBulk = false
  ): void {
    const { actionType, selectedRows } = event;
    const selectedFirstRow = selectedRows[0];

    if (!selectedFirstRow) {
      this.logger.error(
        'TDS entry row action: selected row missing (unexpected)'
      );
      return;
    }

    if (actionType === EButtonActionType.VIEW) {
      this.showTdsEntryDetailsDrawer(selectedFirstRow);
      return;
    }

    if (actionType === EButtonActionType.PAID) {
      // One challan covers one project's vendor deductions (several vendors are allowed).
      const mismatch = getBulkSelectionMismatchReason(selectedRows, {
        requireSameParty: false,
      });
      if (mismatch) {
        this.notificationService.error(mismatch);
        return;
      }
    }

    const actionConfig = getTdsActionConfig(
      actionType,
      selectedFirstRow.partyType
    );
    if (!actionConfig) {
      this.logger.error(`TDS entry: unsupported action "${actionType}"`);
      return;
    }

    const dynamicComponentInputs: Record<string, unknown> = {
      selectedRecord: selectedRows,
      onSuccess: () => this.loadTdsEntryList(),
    };

    const recordDetail = this.prepareTdsEntryRecordDetail(selectedFirstRow);

    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      actionConfig,
      recordDetail,
      isBulk,
      !isBulk,
      dynamicComponentInputs
    );
  }

  private prepareTdsEntryRecordDetail(
    row: ITdsEntryGetBaseResponseDto
  ): IDataViewDetailsWithEntity {
    const partyName =
      row.partyType === EDocContext.SALES
        ? (formatDocParty(row.contractor) ?? '—')
        : (formatDocParty(row.vendor) ?? '—');

    const invoiceRef = resolveTdsInvoiceReference(row);

    const entryData: IDataViewDetails['entryData'] = [
      {
        label: 'Invoice date',
        value: invoiceRef.invoiceDate ?? '',
        type: EDataType.DATE,
        format: APP_CONFIG.DATE_FORMATS.DEFAULT,
      },
      {
        label: 'Taxable amount',
        value: row.taxableAmount,
        type: EDataType.CURRENCY,
        format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
      },
      {
        label: 'TDS amount',
        value: row.tdsAmount,
        type: EDataType.CURRENCY,
        format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
      },
      {
        label: 'TDS %',
        value: formatTaxRateLabel(
          invoiceRef.tdsPercentage,
          row.tdsAmount,
          row.taxableAmount
        ),
        type: EDataType.TEXT,
      },
      {
        label: 'Deposit',
        value: getTdsDepositLabel(row),
        type: EDataType.STATUS,
      },
      {
        label: `Verified in ${getTdsVerifyPortalName(row.partyType)}`,
        value: getVerificationLabel(row.isVerified),
        type: EDataType.STATUS,
      },
    ];

    return {
      details: [
        {
          status: {
            entryType: row.partyType,
            approvalStatus: row.isVerified ? 'approved' : 'pending',
          },
          entryData,
        },
      ],
      entity: {
        name: partyName.trim(),
        subtitle: invoiceRef.invoiceNumber ?? '—',
      },
    };
  }

  private showTdsEntryDetailsDrawer(row: ITdsEntryGetBaseResponseDto): void {
    this.drawerService.showDrawer(GetTdsEntryDetailComponent, {
      header: 'TDS entry details',
      subtitle: 'Detailed view',
      componentData: { tdsEntry: row },
    });
  }

  private getPageHeaderConfig(): IPageHeaderConfig {
    return {
      title: '',
      subtitle: '',
      showHeaderButton: false,
      showHeaderFilter: true,
      showGoBackButton: false,
      showNotificationBell: false,
    };
  }
}
