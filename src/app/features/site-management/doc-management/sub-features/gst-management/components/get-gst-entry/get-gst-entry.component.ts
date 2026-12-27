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
  createGstEntryTableEnhancedConfig,
  getGstActionConfig,
  getGstIsVerifiedFilterFieldConfig,
  getGstSettlementFilterFieldConfig,
} from '../../config';
import {
  IGstEntryGetBaseResponseDto,
  IGstEntryGetFormDto,
  IGstEntryGetResponseDto,
} from '../../types/gst.dto';
import { IGstEntry } from '../../types/gst.interface';
import { ActivatedRoute } from '@angular/router';
import {
  injectHeaderFilterQueryParams,
  selectOptionValues,
} from '@features/site-management/doc-management/shared/utils/header-filter-query-params.util';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, finalize, Subject, switchMap } from 'rxjs';
import { GstService } from '../../services/gst.service';
import { DataTableComponent } from '@shared/components/data-table/data-table.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { DocAmountComponent } from '@features/site-management/doc-management/shared/components/doc-amount/doc-amount.component';
import { DocReferenceComponent } from '@features/site-management/doc-management/shared/components/doc-reference/doc-reference.component';
import { DocWorkspaceContextComponent } from '@features/site-management/doc-management/shared/components/doc-workspace-context/doc-workspace-context.component';
import { ProjectWorkspaceContextService } from '@features/site-management/project-management/services/project-workspace-context.service';
import { DocReferenceHierarchy } from '@features/site-management/doc-management/shared/utils/doc-reference-hierarchy.builder';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import {
  formatTaxRateLabel,
  formatTaxRateSuffix,
  getBulkSelectionMismatchReason,
  getGstSettlementLabel,
  getGstVerifyPortalName,
  getVerificationLabel,
} from '@features/site-management/doc-management/shared/utils/tax-register-status.util';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { GetGstEntryDetailComponent } from '../get-gst-entry-detail/get-gst-entry-detail.component';

import { WorkspaceDocMetricsComponent } from '@features/site-management/doc-management/shared/components/workspace-doc-metrics/workspace-doc-metrics.component';
import { EDocAmountTone } from '@features/site-management/doc-management/shared/types/doc-amount.types';
import { formatDocParty } from '@features/site-management/doc-management/shared/utils/doc-party-name.util';

@Component({
  selector: 'app-get-gst-entry',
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
  templateUrl: './get-gst-entry.component.html',
  styleUrl: './get-gst-entry.component.scss',
})
export class GetGstEntryComponent implements OnInit {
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
  private readonly gstService = inject(GstService);
  private readonly workspaceContext = inject(ProjectWorkspaceContextService);
  private readonly route = inject(ActivatedRoute);

  /** Contractor (sales) or vendor (purchase) side, from the parent workspace tab. */
  protected readonly docContext =
    (this.route.parent?.snapshot.data['docContext'] as
      | EDocContext
      | undefined) ?? null;

  protected readonly isVerifiedFilterFieldConfig: IInputFieldsConfig =
    getGstIsVerifiedFilterFieldConfig(this.docContext);
  /** Page-header filters live in the URL, so refresh / shared links keep them. */
  private readonly headerParams = injectHeaderFilterQueryParams();
  protected readonly selectedIsVerified = signal<string | undefined>(
    this.headerParams.read(
      'gstVerified',
      selectOptionValues(this.isVerifiedFilterFieldConfig)
    )
  );
  protected readonly settlementFilterFieldConfig: IInputFieldsConfig =
    getGstSettlementFilterFieldConfig(this.docContext);
  protected readonly selectedSettlementStatus = signal<string | undefined>(
    this.headerParams.read(
      'gstHeld',
      selectOptionValues(this.settlementFilterFieldConfig)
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
        untracked(() => this.loadGstEntryList());
      }
    });
  }

  ngOnInit(): void {
    this.table = this.dataTableService.createTable(
      createGstEntryTableEnhancedConfig(this.docContext)
    );

    this.loadTrigger$
      .pipe(
        switchMap(() => {
          this.table.setLoading(true);
          return this.gstService.getGstEntryList(this.prepareParamData()).pipe(
            finalize(() => this.table.setLoading(false)),
            catchError(error => {
              this.table.setLoadError();
              this.logger.logUserAction(
                'Failed to load GST register entries',
                error
              );
              return EMPTY;
            })
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IGstEntryGetResponseDto) => {
          const { records, totalRecords } = response;
          this.table.setData(this.mapTableData(records));
          this.table.updateTableConfig({ totalRecords });
          this.logger.logUserAction('GST register entries loaded successfully');
        },
      });
  }

  protected docGstAmountSegments(row: IGstEntry): IDocAmountSegment[] {
    return [
      {
        dataType: EDataType.CURRENCY,
        label: 'Taxable',
        tone: EDocAmountTone.TAXABLE,
        value: row.taxableAmount,
      },
      {
        dataType: EDataType.CURRENCY,
        label: 'GST',
        tone: EDocAmountTone.GST,
        value: row.gstAmount,
        suffix: row.gstRateSuffix,
      },
    ];
  }

  private loadGstEntryList(): void {
    this.loadTrigger$.next();
  }

  private prepareParamData(): IGstEntryGetFormDto {
    const base =
      this.tableServerSideFilterAndSortService.buildQueryParams<IGstEntryGetFormDto>(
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
      ...(this.selectedSettlementStatus()
        ? {
            settlementStatus:
              this.selectedSettlementStatus() as IGstEntryGetFormDto['settlementStatus'],
          }
        : {}),
    };
  }

  protected onSettlementStatusFilterChange(value: unknown): void {
    this.selectedSettlementStatus.set(
      typeof value === 'string' && value.length > 0 ? value : undefined
    );
    this.headerParams.write({ gstHeld: this.selectedSettlementStatus() });
    this.loadGstEntryList();
  }

  protected onIsVerifiedFilterChange(value: unknown): void {
    this.selectedIsVerified.set(
      value === 'true' || value === 'false' ? value : undefined
    );
    this.headerParams.write({ gstVerified: this.selectedIsVerified() });
    this.loadGstEntryList();
  }

  private mapTableData(response: IGstEntryGetBaseResponseDto[]): IGstEntry[] {
    return response.map(
      record =>
        ({
          id: record.id,
          partyType: record.partyType,
          invoiceDate: record.invoice.invoiceDate,
          taxableAmount: record.taxableAmount,
          gstAmount: record.gstAmount,
          gstRateSuffix: formatTaxRateSuffix(
            record.invoice.gstPercentage,
            record.gstAmount,
            record.taxableAmount
          ),
          verificationStatusLabel: getVerificationLabel(record.isVerified),
          settlementStatusLabel: getGstSettlementLabel(record),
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
          documentReferenceHierarchy: DocReferenceHierarchy.forBookPaymentRow({
            poNumber: record.invoice.jmc?.po?.poNumber,
            jmcNumber: record.invoice.jmc?.jmcNumber,
            invoiceNumber: record.invoice.invoiceNumber,
          }),
          originalRawData: record,
        }) satisfies IGstEntry
    );
  }

  protected onTableStateChange(tableFilterData: TableLazyLoadEvent): void {
    this.tableFilterData = tableFilterData;
    this.loadGstEntryList();
  }

  protected handleGstEntryTableActionClick(
    event: ITableActionClickEvent<IGstEntryGetBaseResponseDto>,
    isBulk = false
  ): void {
    const { actionType, selectedRows } = event;
    const selectedFirstRow = selectedRows[0];

    if (!selectedFirstRow) {
      this.logger.error(
        'GST entry row action: selected row missing (unexpected)'
      );
      return;
    }

    if (actionType === EButtonActionType.VIEW) {
      this.showGstEntryDetailsDrawer(selectedFirstRow);
      return;
    }

    if (actionType === EButtonActionType.PAID) {
      // One settlement covers one project, one side and one party.
      const mismatch = getBulkSelectionMismatchReason(selectedRows, {
        requireSameParty: true,
      });
      if (mismatch) {
        this.notificationService.error(mismatch);
        return;
      }
    }

    const actionConfig = getGstActionConfig(
      actionType,
      selectedFirstRow.partyType
    );
    if (!actionConfig) {
      this.logger.error(`GST entry: unsupported action "${actionType}"`);
      return;
    }

    const dynamicComponentInputs: Record<string, unknown> = {
      selectedRecord: selectedRows,
      onSuccess: () => this.loadGstEntryList(),
    };

    const recordDetail = this.prepareGstEntryRecordDetail(selectedFirstRow);

    this.confirmationDialogService.showConfirmationDialog(
      actionType,
      actionConfig,
      recordDetail,
      isBulk,
      !isBulk,
      dynamicComponentInputs
    );
  }

  private prepareGstEntryRecordDetail(
    row: IGstEntryGetBaseResponseDto
  ): IDataViewDetailsWithEntity {
    const partyName =
      row.partyType === EDocContext.SALES
        ? (formatDocParty(row.contractor) ?? '—')
        : (formatDocParty(row.vendor) ?? '—');

    const entryData: IDataViewDetails['entryData'] = [
      {
        label: 'Invoice date',
        value: row.invoice.invoiceDate,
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
        label: 'GST amount',
        value: row.gstAmount,
        type: EDataType.CURRENCY,
        format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
      },
      {
        label: 'GST %',
        value: formatTaxRateLabel(
          row.invoice.gstPercentage,
          row.gstAmount,
          row.taxableAmount
        ),
        type: EDataType.TEXT,
      },
      {
        label: `Verified in ${getGstVerifyPortalName(row.partyType)}`,
        value: getVerificationLabel(row.isVerified),
        type: EDataType.STATUS,
      },
      {
        label: 'Held GST',
        value: getGstSettlementLabel(row),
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
        subtitle: row.invoice.invoiceNumber,
      },
    };
  }

  private showGstEntryDetailsDrawer(row: IGstEntryGetBaseResponseDto): void {
    this.drawerService.showDrawer(GetGstEntryDetailComponent, {
      header: 'GST entry details',
      subtitle: 'Detailed view',
      componentData: { gstEntry: row },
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
