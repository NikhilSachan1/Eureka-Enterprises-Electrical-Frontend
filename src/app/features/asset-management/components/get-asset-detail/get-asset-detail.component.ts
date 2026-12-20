import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AssetService } from '@features/asset-management/services/asset.service';
import {
  IAssetDetailGetFormDto,
  IAssetDetailGetResponseDto,
  IAssetGetBaseResponseDto,
} from '@features/asset-management/types/asset.dto';
import { DrawerDetailBase } from '@shared/base/drawer-detail.base';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import { AppConfigurationService } from '@shared/services';
import {
  EDataType,
  IDataViewDetails,
  IDataViewDetailsWithEntity,
  IEntityViewDetails,
} from '@shared/types';
import { getMappedValueFromArrayOfObjects } from '@shared/utility';
import { finalize } from 'rxjs';
import { ViewDetailComponent } from '@shared/components/view-detail/view-detail.component';
import { APP_CONFIG } from '@core/config';

@Component({
  selector: 'app-get-asset-detail',
  imports: [ViewDetailComponent],
  templateUrl: './get-asset-detail.component.html',
  styleUrl: './get-asset-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetAssetDetailComponent extends DrawerDetailBase {
  protected readonly drawerData = inject(DRAWER_DATA) as {
    asset: IAssetGetBaseResponseDto;
  };
  private readonly assetService = inject(AssetService);
  protected readonly appConfigService = inject(AppConfigurationService);
  private readonly appConfigurationService = inject(AppConfigurationService);

  protected readonly _assetDetails = signal<
    IDataViewDetailsWithEntity | undefined
  >(undefined);

  protected readonly ALL_DATA_TYPES = EDataType;

  override onDrawerShow(): void {
    this.loadAssetDetails();
  }

  private loadAssetDetails(): void {
    this.setDrawerLoading(true);
    const paramData = this.prepareParamData();

    this.assetService
      .getAssetDetailById(paramData)
      .pipe(
        finalize(() => {
          this.setDrawerLoading(false);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IAssetDetailGetResponseDto) => {
          this.appConfigurationService.runAfterTouchedConfiguration(
            () => this.mapDetailData(response),
            mappedData => this._assetDetails.set(mappedData)
          );
          this.logger.logUserAction('Asset details loaded successfully');
        },
        error: error => {
          this.logger.error('Failed to load asset details', error);
        },
      });
  }

  private prepareParamData(): IAssetDetailGetFormDto {
    return {
      assetId: this.drawerData.asset.id,
    };
  }

  private mapDetailData(
    response: IAssetDetailGetResponseDto
  ): IDataViewDetailsWithEntity {
    const mappedDetails = [...response.versionHistory].reverse().map(record => {
      const entryData: IDataViewDetails['entryData'] = [
        {
          label: 'Asset Name',
          value: record.name,
        },
        {
          label: 'Model',
          value: record.model,
        },
        {
          label: 'Serial Number',
          value: record.serialNumber,
        },
        {
          label: 'Category',
          value: getMappedValueFromArrayOfObjects(
            this.appConfigurationService.assetCategories(),
            record.category
          ),
        },
        {
          label: 'Asset Type',
          value: getMappedValueFromArrayOfObjects(
            this.appConfigurationService.assetTypes(),
            record.assetType
          ),
        },
        {
          label: 'Calibration From',
          value: record.calibrationFrom
            ? getMappedValueFromArrayOfObjects(
                this.appConfigurationService.assetCalibrationSources(),
                record.calibrationFrom
              )
            : '-',
        },
        {
          label: 'Calibration Frequency',
          value: record.calibrationFrequency
            ? getMappedValueFromArrayOfObjects(
                this.appConfigurationService.assetCalibrationFrequencies(),
                record.calibrationFrequency
              )
            : '-',
        },
        {
          label: 'Calibration Period',
          value: [record.calibrationStartDate, record.calibrationEndDate],
          type: EDataType.RANGE,
          dataType: EDataType.DATE,
          format: APP_CONFIG.DATE_FORMATS.DEFAULT,
        },
        {
          label: 'Calibration File',
          value: record.calibrationDocumentKeys,
          type: EDataType.ATTACHMENTS,
        },
        {
          label: 'Purchase Date',
          value: record.purchaseDate,
          type: EDataType.DATE,
          format: APP_CONFIG.DATE_FORMATS.DEFAULT,
        },
        {
          label: 'Vendor Name',
          value: record.vendorName,
        },
        {
          label: 'Warranty Period',
          value: [record.warrantyStartDate, record.warrantyEndDate],
          type: EDataType.RANGE,
          dataType: EDataType.DATE,
          format: APP_CONFIG.DATE_FORMATS.DEFAULT,
        },
        {
          label: 'Attachment(s)',
          value: record.documentKeys,
          type: EDataType.ATTACHMENTS,
        },
      ];

      return {
        status: {
          // Same label as the list ("At Office", not "At_office"), so its colour matches too.
          approvalStatus: getMappedValueFromArrayOfObjects(
            this.appConfigurationService.assetStatuses(),
            record.status
          ),
        },
        entryData,
        createdBy: {
          user: record.createdByUser,
          date: record.createdAt,
          notes: record.remarks,
        },
      };
    });

    return {
      details: mappedDetails,
      entity: this.getAssetDetails(),
    };
  }

  protected getAssetDetails(): IEntityViewDetails {
    const { name, assetId } = this.drawerData.asset;
    return {
      name,
      subtitle: assetId,
    };
  }
}
