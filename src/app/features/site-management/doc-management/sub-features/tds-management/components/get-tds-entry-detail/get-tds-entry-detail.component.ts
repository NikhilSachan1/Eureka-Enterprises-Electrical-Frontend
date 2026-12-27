import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { DrawerDetailBase } from '@shared/base/drawer-detail.base';
import { ViewDetailComponent } from '@shared/components/view-detail/view-detail.component';
import {
  ITdsEntryDetailGetResponseDto,
  ITdsEntryGetBaseResponseDto,
} from '../../types/tds.dto';
import { TdsService } from '../../services/tds.service';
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
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import {
  formatTaxRateSuffix,
  getTdsDepositLabel,
  getTdsVerifyPortalName,
  getVerificationLabel,
} from '@features/site-management/doc-management/shared/utils/tax-register-status.util';
import {
  buildTdsDocumentReference,
  resolveTdsInvoiceReference,
} from '../../utils/tds-invoice-reference.util';
import { EDocAmountTone } from '@features/site-management/doc-management/shared/types/doc-amount.types';
import { formatDocParty } from '@features/site-management/doc-management/shared/utils/doc-party-name.util';

@Component({
  selector: 'app-get-tds-entry-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ViewDetailComponent,
    DocReferenceComponent,
    DocAmountComponent,
    DocWorkspaceContextComponent,
  ],
  templateUrl: './get-tds-entry-detail.component.html',
  styleUrl: './get-tds-entry-detail.component.scss',
})
export class GetTdsEntryDetailComponent extends DrawerDetailBase {
  protected readonly drawerData = inject(DRAWER_DATA) as {
    tdsEntry: ITdsEntryGetBaseResponseDto;
  };
  private readonly tdsService = inject(TdsService);

  protected readonly _tdsEntryDetails = signal<
    IDataViewDetailsWithEntity | undefined
  >(undefined);

  override onDrawerShow(): void {
    this.loadTdsEntryDetails();
  }

  private loadTdsEntryDetails(): void {
    this.setDrawerLoading(true);

    this.tdsService
      .getTdsEntryDetailById(this.drawerData.tdsEntry.id)
      .pipe(
        finalize(() => {
          this.setDrawerLoading(false);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: ITdsEntryDetailGetResponseDto) => {
          this._tdsEntryDetails.set(this.mapTdsEntryDetailData(response));
          this.logger.logUserAction('TDS entry detail loaded successfully');
        },
        error: error => {
          this.logger.error('Failed to load TDS entry detail', error);
        },
      });
  }

  private mapTdsEntryDetailData(
    record: ITdsEntryDetailGetResponseDto
  ): IDataViewDetailsWithEntity {
    const invoiceRef = resolveTdsInvoiceReference(record);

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
        value: invoiceRef.invoiceDate ?? '',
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
        value: buildTdsDocumentReference(invoiceRef),
        customTemplateKey: 'documentReferenceHierarchy',
        detailTemplateFullRow: false,
      },
      {
        label: 'Amounts',
        value: {
          taxableAmount: record.taxableAmount,
          tdsAmount: record.tdsAmount,
          rateSuffix: formatTaxRateSuffix(
            invoiceRef.tdsPercentage,
            record.tdsAmount,
            record.taxableAmount
          ),
        },
        customTemplateKey: 'tdsEntryDetailAmounts',
        detailTemplateFullRow: false,
      },
      {
        label: 'Deposit',
        value: getTdsDepositLabel(record),
        type: EDataType.STATUS,
      },
      {
        label: `Verified in ${getTdsVerifyPortalName(record.partyType)}`,
        value: getVerificationLabel(record.isVerified),
        type: EDataType.STATUS,
      },
    ];

    entryData.push({
      label: 'Verification proof',
      value: record.verifyFileKey ? [record.verifyFileKey] : [],
      type: EDataType.ATTACHMENTS,
    });

    const challan = record.tdsPayment;
    if (record.partyType === EDocContext.PURCHASE && challan) {
      entryData.push(
        {
          label: 'Date of deposit',
          value: challan.paymentDate,
          type: EDataType.DATE,
          format: APP_CONFIG.DATE_FORMATS.DEFAULT,
        },
        {
          label: 'UTR / Reference No.',
          value: challan.utrNumber ?? '—',
          type: EDataType.TEXT,
        },
        {
          label: 'Challan copy',
          value: challan.fileKey ? [challan.fileKey] : [],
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
    record: ITdsEntryDetailGetResponseDto
  ): IEntityViewDetails {
    const invoiceRef = resolveTdsInvoiceReference(record);

    return {
      name:
        record.partyType === EDocContext.SALES
          ? (formatDocParty(record.contractor) ?? '')
          : (formatDocParty(record.vendor) ?? ''),
      subtitle: invoiceRef.invoiceNumber ?? '—',
    };
  }

  protected docTdsEntryDrawerAmountSegments(v: {
    taxableAmount: string;
    tdsAmount: string;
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
        label: 'TDS',
        tone: EDocAmountTone.DEDUCTION,
        value: v.tdsAmount,
        suffix: v.rateSuffix,
      },
    ];
  }
}
