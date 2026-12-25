import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { DrawerDetailBase } from '@shared/base/drawer-detail.base';
import { ViewDetailComponent } from '@shared/components/view-detail/view-detail.component';
import {
  IJmcDetailGetRequestDto,
  IJmcDetailGetResponseDto,
  IJmcGetBaseResponseDto,
} from '../../types/jmc.dto';
import { JmcService } from '../../services/jmc.service';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import {
  AppConfigurationService,
  GalleryService,
  LoadingService,
  NotificationService,
} from '@shared/services';
import {
  EDataType,
  IAttachmentsGetResponseDto,
  IDataViewDetails,
  IDataViewDetailsWithEntity,
  IDetailEntryData,
  IEntityViewDetails,
} from '@shared/types';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { APP_CONFIG } from '@core/config';
import { getMappedValueFromArrayOfObjects } from '@shared/utility';
import { DocReferenceComponent } from '@features/site-management/doc-management/shared/components/doc-reference/doc-reference.component';
import { DocWorkspaceContextComponent } from '@features/site-management/doc-management/shared/components/doc-workspace-context/doc-workspace-context.component';
import { DocReferenceHierarchy } from '@features/site-management/doc-management/shared/utils/doc-reference-hierarchy.builder';
import { formatDocParties } from '@features/site-management/doc-management/shared/utils/doc-party-name.util';

@Component({
  selector: 'app-get-jmc-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ViewDetailComponent,
    DocReferenceComponent,
    DocWorkspaceContextComponent,
  ],
  templateUrl: './get-jmc-detail.component.html',
  styleUrl: './get-jmc-detail.component.scss',
})
export class GetJmcDetailComponent extends DrawerDetailBase {
  protected readonly drawerData = inject(DRAWER_DATA) as {
    jmc: IJmcGetBaseResponseDto;
  };
  private readonly jmcService = inject(JmcService);
  private readonly appConfigurationService = inject(AppConfigurationService);
  private readonly galleryService = inject(GalleryService);
  private readonly loadingService = inject(LoadingService);
  private readonly notificationService = inject(NotificationService);

  protected readonly _jmcDetails = signal<
    IDataViewDetailsWithEntity | undefined
  >(undefined);

  protected readonly ALL_DATA_TYPES = EDataType;
  protected readonly APP_CONFIG = APP_CONFIG;

  override onDrawerShow(): void {
    this.loadJmcDetails();
  }

  private loadJmcDetails(): void {
    this.setDrawerLoading(true);
    const paramData = this.prepareParamData();

    this.jmcService
      .getJmcDetailById(paramData.id)
      .pipe(
        finalize(() => {
          this.setDrawerLoading(false);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IJmcDetailGetResponseDto) => {
          this.appConfigurationService.runAfterTouchedConfiguration(
            () => this.mapDetailData(response),
            mappedData => this._jmcDetails.set(mappedData)
          );
          this.logger.logUserAction('JMC details loaded successfully');
        },
        error: error => {
          this.logger.error('Failed to load JMC details', error);
        },
      });
  }

  private prepareParamData(): IJmcDetailGetRequestDto {
    return {
      id: this.drawerData.jmc.id,
    };
  }

  private mapDetailData(
    response: IJmcDetailGetResponseDto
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
        label: 'JMC Date',
        value: record.jmcDate,
        type: EDataType.DATE,
        format: APP_CONFIG.DATE_FORMATS.DEFAULT,
      },
      {
        label: 'Document reference',
        value: DocReferenceHierarchy.forInvoiceOrJmcParentRow({
          poNumber: record.po.poNumber,
          jmcNumber: record.jmcNumber,
        }),
        customTemplateKey: 'documentReferenceHierarchy',
        detailTemplateFullRow: false,
      },
      {
        label: 'Lock status',
        value: record.isLocked ? 'Locked' : 'Unlocked',
        type: EDataType.STATUS,
      },
    ];

    if (record.isSystemGenerated && record.items?.length) {
      entryData.push({
        label: 'Line items',
        value: record.items,
        customTemplateKey: 'jmcLineItems',
        detailTemplateFullRow: true,
        detailTemplatePlain: true,
      });
    }

    if (record.isSystemGenerated) {
      entryData.push({
        label: 'JMC DOC',
        value: [record.id],
        type: EDataType.ATTACHMENTS,
        enableAttachmentGallery: false,
      });
    }

    entryData.push({
      label: 'Signed copy',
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
      entity: this.getJmcDetails(),
    };
  }

  protected getJmcDetails(): IEntityViewDetails {
    const { contractor, vendor, jmcNumber } = this.drawerData.jmc;
    const parts = [contractor?.name, vendor?.name].filter(Boolean);
    return {
      name: parts.length > 0 ? parts.join(' · ') : 'Job material certificate',
      subtitle: jmcNumber ?? 'No JMC',
    };
  }

  protected handleDetailAttachmentClick(entry: IDetailEntryData): void {
    const jmcId = (entry.value as string[])?.[0];
    if (!jmcId) {
      return;
    }
    this.openJmcDoc(jmcId);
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
}
