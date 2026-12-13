import { APP_CONFIG } from '@core/config';
import { IAssetGetResponseDto } from '@features/asset-management/types/asset.dto';
import {
  EDataType,
  ETableActionTypeValue,
  IDataTableConfig,
  IDataTableHeaderConfig,
  IEnhancedTableConfig,
} from '@shared/types';

export const ASSET_EVENT_HISTORY_TABLE_CONFIG: Partial<IDataTableConfig> = {
  emptyMessage: 'No asset event history record found.',
  showCheckbox: false,
};

export const ASSET_EVENT_HISTORY_TABLE_HEADER_CONFIG: Partial<IDataTableHeaderConfig>[] =
  [
    {
      field: 'eventDate',
      header: 'Date & Time',
      bodyTemplate: EDataType.DATE,
      dataType: EDataType.DATE,
      dateFormat: APP_CONFIG.DATE_FORMATS.DEFAULT_WITH_TIME,
      serverSideFilterAndSortConfig: {
        sortField: 'createdAt',
        filterField: 'assetEventDate', // Required for date range filter to be sent in API payload
      },
    },
    {
      field: 'eventType',
      header: 'Action',
      bodyTemplate: EDataType.STATUS,
      showSort: false,
    },
    {
      field: 'fromUserName',
      header: 'Previous Holder',
      bodyTemplate: EDataType.TEXT_WITH_SUBTITLE,
      subtitle: { field: 'fromUserCode' },
      showImage: true,
      dummyImageField: 'fromUserName',
      primaryFieldHighlight: true,
      showSort: false,
    },
    {
      field: 'toUserName',
      header: 'New Holder',
      bodyTemplate: EDataType.TEXT_WITH_SUBTITLE,
      subtitle: { field: 'toUserCode' },
      showImage: true,
      dummyImageField: 'toUserName',
      primaryFieldHighlight: true,
      showSort: false,
    },
    {
      field: 'createdByName',
      header: 'Action Performed By',
      bodyTemplate: EDataType.TEXT_WITH_SUBTITLE,
      subtitle: { field: 'createdByCode' },
      showImage: true,
      dummyImageField: 'createdByName',
      primaryFieldHighlight: true,
      showSort: false,
    },
    {
      field: 'remarks',
      header: 'Remarks',
      bodyTemplate: EDataType.TEXT_WITH_READ_MORE,
      // Lost / recovered events also show the amount charged or refunded.
      customTemplateKey: 'eventRemarks',
      showSort: false,
    },
    {
      field: 'documentKeys',
      header: 'Attachments',
      bodyTemplate: EDataType.ATTACHMENTS,
      showSort: false,
    },
  ];

export const ASSET_EVENT_HISTORY_TABLE_ENHANCED_CONFIG: IEnhancedTableConfig<
  IAssetGetResponseDto['records'][number]
> = {
  tableConfig: ASSET_EVENT_HISTORY_TABLE_CONFIG,
  headers: ASSET_EVENT_HISTORY_TABLE_HEADER_CONFIG,
};

/** Return events read as office returns, so they are not mistaken for a handover back. */
export const ASSET_RETURN_EVENT_LABELS: Partial<Record<string, string>> = {
  [ETableActionTypeValue.RETURN_INITIATED]: 'Office Return Initiated',
  [ETableActionTypeValue.RETURN_ACCEPTED]: 'Office Return Accepted',
  [ETableActionTypeValue.RETURN_REJECTED]: 'Office Return Rejected',
  [ETableActionTypeValue.RETURN_CANCELLED]: 'Office Return Cancelled',
};

/** Event label for the history: office-return wording for return events, the configured label otherwise. */
export function getAssetEventLabel(
  eventType: string,
  configuredLabel: string
): string {
  return ASSET_RETURN_EVENT_LABELS[eventType] ?? configuredLabel;
}
