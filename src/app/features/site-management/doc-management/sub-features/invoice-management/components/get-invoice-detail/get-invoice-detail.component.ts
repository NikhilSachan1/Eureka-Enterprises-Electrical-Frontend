import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { DrawerDetailBase } from '@shared/base/drawer-detail.base';
import { ViewDetailComponent } from '@shared/components/view-detail/view-detail.component';
import {
  IInvoiceDetailGetRequestDto,
  IInvoiceDetailGetResponseDto,
  IInvoiceGetBaseResponseDto,
} from '../../types/invoice.dto';
import { InvoiceService } from '../../services/invoice.service';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import { AppConfigurationService } from '@shared/services';
import {
  EDataType,
  IDataViewDetails,
  IDataViewDetailsWithEntity,
  IEntityViewDetails,
} from '@shared/types';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { APP_CONFIG } from '@core/config';
import { getMappedValueFromArrayOfObjects } from '@shared/utility';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { DocAmountComponent } from '@features/site-management/doc-management/shared/components/doc-amount/doc-amount.component';
import { InvoicePaymentSummaryComponent } from '@features/site-management/doc-management/shared/components/invoice-payment-summary/invoice-payment-summary.component';
import { DocReferenceComponent } from '@features/site-management/doc-management/shared/components/doc-reference/doc-reference.component';
import { DocWorkspaceContextComponent } from '@features/site-management/doc-management/shared/components/doc-workspace-context/doc-workspace-context.component';
import type { IDocAmountSegment } from '@features/site-management/doc-management/shared/types/doc-amount.interface';
import { DocReferenceHierarchy } from '@features/site-management/doc-management/shared/utils/doc-reference-hierarchy.builder';
import {
  buildInvoiceAdvanceSettlementFlowSegments,
  buildInvoiceBookedPaidSegments,
  buildInvoiceTaxGstAmountSegments,
} from '../../utils/invoice-table-row.util';
import { formatDocParties } from '@features/site-management/doc-management/shared/utils/doc-party-name.util';

@Component({
  selector: 'app-get-invoice-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ViewDetailComponent,
    DocReferenceComponent,
    DocAmountComponent,
    InvoicePaymentSummaryComponent,
    DocWorkspaceContextComponent,
  ],
  templateUrl: './get-invoice-detail.component.html',
  styleUrl: './get-invoice-detail.component.scss',
})
export class GetInvoiceDetailComponent extends DrawerDetailBase {
  protected readonly drawerData = inject(DRAWER_DATA) as {
    invoice: IInvoiceGetBaseResponseDto;
  };
  private readonly invoiceService = inject(InvoiceService);
  private readonly appConfigurationService = inject(AppConfigurationService);

  protected readonly _invoiceDetails = signal<
    IDataViewDetailsWithEntity | undefined
  >(undefined);

  protected readonly APP_CONFIG = APP_CONFIG;
  override onDrawerShow(): void {
    this.loadInvoiceDetails();
  }

  private loadInvoiceDetails(): void {
    this.setDrawerLoading(true);
    const paramData = this.prepareParamData();

    this.invoiceService
      .getInvoiceDetailById(paramData.id)
      .pipe(
        finalize(() => {
          this.setDrawerLoading(false);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IInvoiceDetailGetResponseDto) => {
          this.appConfigurationService.runAfterTouchedConfiguration(
            () => this.mapDetailData(response),
            mappedData => this._invoiceDetails.set(mappedData)
          );
          this.logger.logUserAction('Invoice details loaded successfully');
        },
        error: error => {
          this.logger.error('Failed to load invoice details', error);
        },
      });
  }

  private prepareParamData(): IInvoiceDetailGetRequestDto {
    return {
      id: this.drawerData.invoice.id,
    };
  }

  private mapDetailData(
    response: IInvoiceDetailGetResponseDto
  ): IDataViewDetailsWithEntity {
    const record = response;

    const entryData: IDataViewDetails['entryData'] = [
      {
        label: 'Workspace overview',
        value: {
          companyName: record.site.company.name,
          partyName: formatDocParties(record.contractor, record.vendor),
          projectName: record.site.name,
          siteLocationSubtitle: `${record.site.city}, ${record.site.state}`,
        },
        customTemplateKey: 'docWorkspaceContextDetail',
        detailTemplateFullRow: true,
      },
      {
        label: 'Invoice Date',
        value: record.invoiceDate,
        type: EDataType.DATE,
        format: APP_CONFIG.DATE_FORMATS.DEFAULT,
      },
      {
        label: 'Document reference',
        value: DocReferenceHierarchy.forInvoiceDetail({
          poNumber: record.jmc.po.poNumber,
          jmcNumber: record.jmc.jmcNumber,
          invoiceNumber: record.invoiceNumber ?? null,
        }),
        customTemplateKey: 'documentReferenceHierarchy',
        detailTemplateFullRow: false,
      },
      {
        label: 'Invoice amounts',
        value: {
          invoiceNumber: record.invoiceNumber,
          taxableAmount: record.taxableAmount,
          tdsAmount: record.tdsAmount,
          tdsPercentage: `(${record.tdsPercentage}%)`,
          gstAmount: record.gstAmount,
          gstPercentage: `${record.gstPercentage}%`,
          isGstHold: record.isGstHold,
          gstStatus: record.gstStatus,
          isSales: record.partyType === EDocContext.SALES,
          totalAmount: record.totalAmount,
        },
        customTemplateKey: 'invoiceDetailAmounts',
        detailTemplateFullRow: false,
      },
      {
        label: 'Payment summary',
        value: record,
        customTemplateKey: 'invoiceDetailBookedPaid',
        detailTemplateFullRow: false,
      },
      {
        label: 'Advance settled',
        value: record,
        customTemplateKey: 'invoiceDetailAdvanceSettlement',
        detailTemplateFullRow: false,
      },
      {
        label: 'Lock status',
        value: record.isLocked ? 'Locked' : 'Unlocked',
        type: EDataType.STATUS,
      },
    ];

    entryData.push({
      label: 'Attachment(s)',
      value: record.fileKey ? [record.fileKey] : [],
      type: EDataType.ATTACHMENTS,
    });

    const detail: IDataViewDetails = {
      status: {
        entryType: record.partyType,
        approvalStatus: getMappedValueFromArrayOfObjects(
          this.appConfigurationService.projectDocumentApprovalStatuses(),
          record.approvalStatus
        ),
      },
      entryData,
      approvalBy: {
        user: record.approvalByUser,
        date: record.approvalAt,
        notes: record.approvalReason,
      },
      createdBy: {
        user: record.createdByUser,
        date: record.createdAt,
        notes: record.remarks,
      },
      updatedBy: {
        user: record.updatedByUser,
        date: record.updatedAt,
      },
    };

    return {
      details: [detail],
      entity: this.getInvoiceDetails(),
    };
  }

  protected getInvoiceDetails(): IEntityViewDetails {
    const { contractor, vendor, invoiceNumber } = this.drawerData.invoice;
    const parts = [contractor?.name, vendor?.name].filter(Boolean);
    return {
      name: parts.length > 0 ? parts.join(' · ') : 'Invoice',
      subtitle: invoiceNumber ?? 'No Invoice',
    };
  }

  protected docInvoiceDrawerTaxGstSegments(v: {
    invoiceNumber: string | null;
    taxableAmount: string;
    tdsAmount: string;
    tdsPercentage: string;
    gstAmount: string;
    totalAmount: string;
    gstPercentage: string;
    isGstHold?: boolean;
    gstStatus?: IInvoiceGetBaseResponseDto['gstStatus'];
    isSales?: boolean;
  }): IDocAmountSegment[] {
    return buildInvoiceTaxGstAmountSegments({
      invoiceNumber: v.invoiceNumber,
      taxableAmount: v.taxableAmount,
      tdsAmount: v.tdsAmount,
      tdsPercentage: v.tdsPercentage,
      gstAmount: v.gstAmount,
      gstPercentage: v.gstPercentage,
      totalAmount: v.totalAmount,
      isGstHold: v.isGstHold,
      gstStatus: v.gstStatus,
      isSales: v.isSales,
    });
  }

  protected isSalesInvoice(record: IInvoiceGetBaseResponseDto): boolean {
    return record.partyType === EDocContext.SALES;
  }

  protected docInvoiceDrawerBookedPaidSegments(
    record: IInvoiceGetBaseResponseDto
  ): IDocAmountSegment[] {
    return buildInvoiceBookedPaidSegments(
      record,
      record.partyType === EDocContext.SALES
    );
  }

  protected docInvoiceDrawerAdvanceSettlementSegments(
    record: IInvoiceGetBaseResponseDto
  ): IDocAmountSegment[] {
    return buildInvoiceAdvanceSettlementFlowSegments(record);
  }
}
