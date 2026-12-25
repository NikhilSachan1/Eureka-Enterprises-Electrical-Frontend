import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { DrawerDetailBase } from '@shared/base/drawer-detail.base';
import { ViewDetailComponent } from '@shared/components/view-detail/view-detail.component';
import { PaymentReceiptComponent } from '@shared/components/payment-receipt/payment-receipt.component';
import {
  IBankTransferDetailGetResponseDto,
  IBankTransferGetBaseResponseDto,
} from '../../types/bank-transfer.dto';
import { BankTransferService } from '../../services/bank-transfer.service';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import {
  IPaymentReceipt,
  EDataType,
  IDataViewDetails,
  IDataViewDetailsWithEntity,
  IEntityViewDetails,
} from '@shared/types';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { APP_CONFIG } from '@core/config';

import { DocReferenceComponent } from '@features/site-management/doc-management/shared/components/doc-reference/doc-reference.component';
import { DocWorkspaceContextComponent } from '@features/site-management/doc-management/shared/components/doc-workspace-context/doc-workspace-context.component';
import { DocReferenceHierarchy } from '@features/site-management/doc-management/shared/utils/doc-reference-hierarchy.builder';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { mapPaidFromAccountToBankDetails } from '@shared/utility';
import { getBankTransferTypeLabel } from '@features/site-management/doc-management/shared/utils/tax-register-status.util';
import {
  bankTransferDirectionLabel,
  isAdvanceRefundTransfer,
} from '../../utils/bank-transfer-direction.util';
import { formatDocParties } from '@features/site-management/doc-management/shared/utils/doc-party-name.util';

@Component({
  selector: 'app-get-bank-transfer-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ViewDetailComponent,
    DocReferenceComponent,
    DocWorkspaceContextComponent,
    PaymentReceiptComponent,
  ],
  templateUrl: './get-bank-transfer-detail.component.html',
  styleUrl: './get-bank-transfer-detail.component.scss',
})
export class GetBankTransferDetailComponent extends DrawerDetailBase {
  protected readonly drawerData = inject(DRAWER_DATA) as {
    bankTransfer: IBankTransferGetBaseResponseDto;
  };
  private readonly bankTransferService = inject(BankTransferService);

  protected readonly _details = signal<IDataViewDetailsWithEntity | undefined>(
    undefined
  );

  protected readonly ALL_DATA_TYPES = EDataType;
  protected readonly APP_CONFIG = APP_CONFIG;

  override onDrawerShow(): void {
    this.loadDetails();
  }

  private loadDetails(): void {
    this.setDrawerLoading(true);
    const { id } = this.drawerData.bankTransfer;

    this.bankTransferService
      .getBankTransferDetailById(id)
      .pipe(
        finalize(() => {
          this.setDrawerLoading(false);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IBankTransferDetailGetResponseDto) => {
          this._details.set(this.mapDetailData(response));
          this.logger.logUserAction('Bank transfer detail loaded');
        },
        error: error => {
          this.logger.error('Failed to load bank transfer detail', error);
        },
      });
  }

  private mapDetailData(
    record: IBankTransferDetailGetResponseDto
  ): IDataViewDetailsWithEntity {
    const invoiceRef = invoiceRefForBankTransfer(record);
    const isSales = record.partyType === EDocContext.SALES;
    // Vendor side, money in: the vendor paid an advance back.
    const isRefund = isAdvanceRefundTransfer(record);
    const isMoneyIn = isSales || isRefund;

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
        label: 'Document reference',
        value: DocReferenceHierarchy.forBankTransferDetailReference({
          poNumber:
            invoiceRef?.jmc?.po?.poNumber ??
            record.bookPayment?.advancePayment?.po?.poNumber ??
            record.advancePayment?.po?.poNumber,
          jmcNumber: invoiceRef?.jmc?.jmcNumber,
          invoiceNumber: invoiceRef?.invoiceNumber,
          advanceNumber:
            record.bookPayment?.advancePayment?.advanceNumber ??
            record.advancePayment?.advanceNumber,
          bookPayment:
            record.partyType === EDocContext.PURCHASE
              ? (record.bookPayment?.bookingDate ?? null)
              : null,
        }),
        customTemplateKey: 'documentReferenceHierarchy',
        detailTemplateFullRow: false,
      },
      {
        label: 'Debit / Credit',
        value: bankTransferDirectionLabel(record),
        type: EDataType.STATUS,
      },
      {
        label: 'Payment type',
        value: getBankTransferTypeLabel(record),
        type: EDataType.STATUS,
      },
      {
        label: isMoneyIn ? 'Received Date' : 'Transfer Date',
        value: record.transferDate,
        type: EDataType.DATE,
        format: APP_CONFIG.DATE_FORMATS.DEFAULT,
      },
      {
        label: 'Amount',
        value: record.transferAmount,
        type: EDataType.CURRENCY,
        format: APP_CONFIG.CURRENCY_CONFIG.DEFAULT,
      },
      {
        label: 'Lock status',
        value: record.isLocked ? 'Locked' : 'Unlocked',
        type: EDataType.STATUS,
      },
      {
        label: isMoneyIn ? 'Receipt' : 'Payment',
        value: {
          reference: record.utrNumber,
          referenceLabel: 'UTR / Reference',
          paidFrom: record.paidFromAccount
            ? mapPaidFromAccountToBankDetails(record.paidFromAccount)
            : null,
          paidFromLabel: isMoneyIn ? 'Received in' : 'Paid from',
        } satisfies IPaymentReceipt,
        customTemplateKey: 'paymentReceipt',
        detailTemplateFullRow: true,
        detailTemplatePlain: true,
      },
      {
        label: isMoneyIn ? 'Proof of receipt' : 'Proof of transfer',
        value: proofAttachmentKeysForBankTransferDetail(record),
        type: EDataType.ATTACHMENTS,
      },
      ...(record.paymentAdvice
        ? [
            {
              label: 'Payment Advice',
              value: record.paymentAdvice.referenceNumber,
            },
            {
              label: 'PA Attachment',
              value: record.paymentAdvice.pdfKey
                ? [record.paymentAdvice.pdfKey]
                : [],
              type: EDataType.ATTACHMENTS,
            },
          ]
        : []),
    ];

    const detail: IDataViewDetails = {
      entryData,
      createdBy: {
        user: record.createdByUser,
        date: record.createdAt,
        notes: record.remarks ?? undefined,
      },
      updatedBy: {
        user: record.updatedByUser,
        date: record.updatedAt,
      },
    };

    return {
      details: [detail],
      entity: this.headerFromRecord(record),
    };
  }

  private headerFromRecord(
    record: IBankTransferDetailGetResponseDto
  ): IEntityViewDetails {
    return {
      name: record.utrNumber,
    };
  }
}

function invoiceRefForBankTransfer(
  record: Pick<IBankTransferGetBaseResponseDto, 'invoice' | 'bookPayment'>
): IBankTransferGetBaseResponseDto['invoice'] {
  return record.invoice ?? record.bookPayment?.invoice ?? null;
}

function proofAttachmentKeysForBankTransferDetail(
  record: IBankTransferDetailGetResponseDto
): string[] {
  if (record.partyType === EDocContext.PURCHASE && record.proofFileKey) {
    return [record.proofFileKey];
  }
  return record.proofFileKey ? [record.proofFileKey] : [];
}
