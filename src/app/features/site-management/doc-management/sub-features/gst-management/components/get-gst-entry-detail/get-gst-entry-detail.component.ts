import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { DrawerDetailBase } from '@shared/base/drawer-detail.base';
import { ViewDetailComponent } from '@shared/components/view-detail/view-detail.component';
import {
  IGstEntryDetailGetResponseDto,
  IGstEntryGetBaseResponseDto,
} from '../../types/gst.dto';
import { GstService } from '../../services/gst.service';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import {
  EDataType,
  IDataViewDetails,
  IDataViewDetailsWithEntity,
  IEntityViewDetails,
} from '@shared/types';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { APP_CONFIG } from '@core/config';
import { DocAmountComponent } from '@features/site-management/doc-management/shared/components/doc-amount/doc-amount.component';
import { DocReferenceComponent } from '@features/site-management/doc-management/shared/components/doc-reference/doc-reference.component';
import { DocWorkspaceContextComponent } from '@features/site-management/doc-management/shared/components/doc-workspace-context/doc-workspace-context.component';
import type { IDocAmountSegment } from '@features/site-management/doc-management/shared/types/doc-amount.interface';
import { DocReferenceHierarchy } from '@features/site-management/doc-management/shared/utils/doc-reference-hierarchy.builder';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import {
  formatTaxRateSuffix,
  getGstSettlementLabel,
  getGstVerifyPortalName,
  getVerificationLabel,
} from '@features/site-management/doc-management/shared/utils/tax-register-status.util';
import { EDocAmountTone } from '@features/site-management/doc-management/shared/types/doc-amount.types';
import { formatDocParty } from '@features/site-management/doc-management/shared/utils/doc-party-name.util';

@Component({
  selector: 'app-get-gst-entry-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ViewDetailComponent,
    DocReferenceComponent,
    DocAmountComponent,
    DocWorkspaceContextComponent,
  ],
  templateUrl: './get-gst-entry-detail.component.html',
  styleUrl: './get-gst-entry-detail.component.scss',
})
export class GetGstEntryDetailComponent extends DrawerDetailBase {
  protected readonly drawerData = inject(DRAWER_DATA) as {
    gstEntry: IGstEntryGetBaseResponseDto;
  };
  private readonly gstService = inject(GstService);

  protected readonly _gstEntryDetails = signal<
    IDataViewDetailsWithEntity | undefined
  >(undefined);

  override onDrawerShow(): void {
    this.loadGstEntryDetails();
  }

  private loadGstEntryDetails(): void {
    this.setDrawerLoading(true);

    this.gstService
      .getGstEntryDetailById(this.drawerData.gstEntry.id)
      .pipe(
        finalize(() => {
          this.setDrawerLoading(false);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IGstEntryDetailGetResponseDto) => {
          this._gstEntryDetails.set(this.mapGstEntryDetailData(response));
          this.logger.logUserAction('GST entry detail loaded successfully');
        },
        error: error => {
          this.logger.error('Failed to load GST entry detail', error);
        },
      });
  }

  private mapGstEntryDetailData(
    record: IGstEntryDetailGetResponseDto
  ): IDataViewDetailsWithEntity {
    const entryData: IDataViewDetails['entryData'] = [
      {
        label: 'Workspace overview',
        value: {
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
        customTemplateKey: 'docWorkspaceContextDetail',
        detailTemplateFullRow: true,
      },
      {
        label: 'Invoice date',
        value: record.invoice.invoiceDate,
        type: EDataType.DATE,
        format: APP_CONFIG.DATE_FORMATS.DEFAULT,
      },
      ...(!record.isVerified && record.revertReason
        ? [
            {
              label: 'Revert reason',
              value: record.revertReason,
              type: EDataType.TEXT_WITH_READ_MORE,
            },
          ]
        : []),
      {
        label: 'Document reference',
        value: DocReferenceHierarchy.forBookPaymentRow({
          poNumber: record.invoice.jmc?.po?.poNumber,
          jmcNumber: record.invoice.jmc?.jmcNumber,
          invoiceNumber: record.invoice.invoiceNumber,
        }),
        customTemplateKey: 'documentReferenceHierarchy',
        detailTemplateFullRow: false,
      },
      {
        label: 'Amounts',
        value: {
          taxableAmount: record.taxableAmount,
          gstAmount: record.gstAmount,
          rateSuffix: formatTaxRateSuffix(
            record.invoice.gstPercentage,
            record.gstAmount,
            record.taxableAmount
          ),
        },
        customTemplateKey: 'gstEntryDetailAmounts',
        detailTemplateFullRow: false,
      },
      {
        label: `Verified in ${getGstVerifyPortalName(record.partyType)}`,
        value: getVerificationLabel(record.isVerified),
        type: EDataType.STATUS,
      },
      {
        label: 'Held GST',
        value: getGstSettlementLabel(record),
        type: EDataType.STATUS,
      },
    ];

    entryData.push({
      label: 'Verification proof',
      value: record.verifyFileKey ? [record.verifyFileKey] : [],
      type: EDataType.ATTACHMENTS,
    });

    const isPurchaseEntry = record.partyType === EDocContext.PURCHASE;
    const booking = record.gstBookPayment;
    const transfer = record.gstBankTransfer;

    // Purchase: the GST release booked against this entry (paid via payment sheet / bank transfer).
    if (record.isGstHold && booking) {
      entryData.push({
        label: 'GST release booked on',
        value: booking.bookingDate,
        type: EDataType.DATE,
        format: APP_CONFIG.DATE_FORMATS.DEFAULT,
      });
    }

    // The bank transfer that moved the held GST.
    if (record.isGstHold && transfer) {
      entryData.push(
        {
          label: isPurchaseEntry ? 'Released on' : 'Received on',
          value: transfer.transferDate,
          type: EDataType.DATE,
          format: APP_CONFIG.DATE_FORMATS.DEFAULT,
        },
        {
          label: 'UTR / Reference No.',
          value: transfer.utrNumber ?? '—',
          type: EDataType.TEXT,
        },
        ...(isPurchaseEntry && transfer.paymentAdvice?.referenceNumber
          ? [
              {
                label: 'Payment advice',
                value: transfer.paymentAdvice.referenceNumber,
                type: EDataType.TEXT,
              },
            ]
          : []),
        {
          label: isPurchaseEntry ? 'Transfer proof' : 'Receipt proof',
          value: transfer.proofFileKey ? [transfer.proofFileKey] : [],
          type: EDataType.ATTACHMENTS,
        }
      );
    }

    // Legacy: settlement recorded directly before GST moved through the payment chain.
    const settlement = record.gstPayment;
    if (record.isGstHold && settlement && !transfer) {
      const isPurchase = isPurchaseEntry;
      entryData.push(
        {
          label: isPurchase ? 'Released on' : 'Received on',
          value: settlement.paymentDate,
          type: EDataType.DATE,
          format: APP_CONFIG.DATE_FORMATS.DEFAULT,
        },
        {
          label: 'UTR / Reference No.',
          value: settlement.utrNumber ?? '—',
          type: EDataType.TEXT,
        },
        ...(isPurchase && settlement.paymentAdviceReferenceNumber
          ? [
              {
                label: 'GST payment advice',
                value: settlement.paymentAdviceReferenceNumber,
                type: EDataType.TEXT,
              },
            ]
          : []),
        {
          label: isPurchase ? 'Release proof' : 'Receipt proof',
          value: settlement.fileKey ? [settlement.fileKey] : [],
          type: EDataType.ATTACHMENTS,
        }
      );
    }

    const detail: IDataViewDetails = {
      status: {
        entryType: record.partyType,
        approvalStatus: record.isVerified ? 'approved' : 'pending',
      },
      entryData,
      // Verified, reverted, released / challan: who did each step, oldest first.
      auditTrail: record.auditTrail,
    };

    return {
      details: [detail],
      entity: this.headerFromRecord(record),
    };
  }

  private headerFromRecord(
    record: IGstEntryDetailGetResponseDto
  ): IEntityViewDetails {
    const partyName =
      record.partyType === EDocContext.SALES
        ? (formatDocParty(record.contractor) ?? '')
        : (formatDocParty(record.vendor) ?? '');

    return {
      name: partyName.trim(),
      subtitle: record.invoice.invoiceNumber,
    };
  }

  protected docGstEntryDrawerAmountSegments(v: {
    taxableAmount: string;
    gstAmount: string;
    rateSuffix?: string;
  }): IDocAmountSegment[] {
    return [
      {
        dataType: EDataType.CURRENCY,
        label: 'Taxable',
        tone: EDocAmountTone.TAXABLE,
        value: v.taxableAmount,
      },
      {
        dataType: EDataType.CURRENCY,
        label: 'GST',
        tone: EDocAmountTone.GST,
        value: v.gstAmount,
        suffix: v.rateSuffix,
      },
    ];
  }
}
