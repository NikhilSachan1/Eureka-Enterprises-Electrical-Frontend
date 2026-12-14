import * as z from 'zod';
import {
  AssetAddRequestSchema,
  AssetAddResponseSchema,
} from '../schemas/add-asset.schema';
import {
  AssetDeleteRequestSchema,
  AssetDeleteResponseSchema,
} from '../schemas/delete-asset.schema';
import {
  AssetEditRequestSchema,
  AssetEditResponseSchema,
} from '../schemas/edit-asset.schema';
import {
  AssetDetailGetRequestSchema,
  AssetDetailGetResponseSchema,
} from '../schemas/get-asset-detail.schema';
import {
  AssetGetBaseResponseSchema,
  AssetGetRequestSchema,
  AssetGetResponseSchema,
  AssetGetStatsResponseSchema,
} from '../schemas/get-asset.schema';
import {
  ActionAssetRequestSchema,
  ActionAssetResponseSchema,
  AssetEventHistoryGetBaseResponseSchema,
  AssetEventHistoryGetRequestSchema,
  AssetEventHistoryGetResponseSchema,
  AssetEventHistoryGetStatsResponseSchema,
  AssetExportReportRequestSchema,
  AssetExportReportResponseSchema,
  LostRecoveryAssetResponseSchema,
  MarkLostAssetRequestSchema,
  MarkRecoveredAssetRequestSchema,
  OffsiteAssetRequestSchema,
} from '../schemas';

/*
  Asset Add
*/
export type IAssetAddRequestDto = z.infer<typeof AssetAddRequestSchema>;
export type IAssetAddFormDto = Omit<
  z.input<typeof AssetAddRequestSchema>,
  'assetCalibrationFiles'
> & {
  assetCalibrationFiles: File[] | null;
};
export type IAssetAddResponseDto = z.infer<typeof AssetAddResponseSchema>;

/*
  Asset Delete
*/
export type IAssetDeleteRequestDto = z.infer<typeof AssetDeleteRequestSchema>;
export type IAssetDeleteFormDto = z.input<typeof AssetDeleteRequestSchema>;
export type IAssetDeleteResponseDto = z.infer<typeof AssetDeleteResponseSchema>;

/*
  Asset Edit
*/
export type IAssetEditRequestDto = z.infer<typeof AssetEditRequestSchema>;
export type IAssetEditFormDto = Omit<
  z.input<typeof AssetEditRequestSchema>,
  'assetCalibrationFiles'
> & {
  assetCalibrationFiles: File[] | null;
};
export type IAssetEditResponseDto = z.infer<typeof AssetEditResponseSchema>;

/*
  Asset Detail Get
*/
export type IAssetDetailGetRequestDto = z.infer<
  typeof AssetDetailGetRequestSchema
>;
export type IAssetDetailGetFormDto = z.input<
  typeof AssetDetailGetRequestSchema
>;
export type IAssetDetailGetResponseDto = z.infer<
  typeof AssetDetailGetResponseSchema
>;

/*
  Asset Get
*/
export type IAssetGetRequestDto = z.infer<typeof AssetGetRequestSchema>;
export type IAssetGetFormDto = z.input<typeof AssetGetRequestSchema>;
export type IAssetGetBaseResponseDto = z.infer<
  typeof AssetGetBaseResponseSchema
>;
export type IAssetGetResponseDto = z.infer<typeof AssetGetResponseSchema>;
export type IAssetGetStatsResponseDto = z.infer<
  typeof AssetGetStatsResponseSchema
>;

/*
  Action Asset
*/
export type IActionAssetRequestDto = z.infer<typeof ActionAssetRequestSchema>;
export type IActionAssetFormDto = z.input<typeof ActionAssetRequestSchema>;
export type IActionAssetUIFormDto = Omit<
  IActionAssetFormDto,
  'assetId' | 'actionType'
>;
export type IActionAssetResponseDto = z.infer<typeof ActionAssetResponseSchema>;

/*
  Asset Event History Get
*/
export type IAssetEventHistoryGetRequestDto = z.infer<
  typeof AssetEventHistoryGetRequestSchema
>;
export type IAssetEventHistoryGetFormDto = z.input<
  typeof AssetEventHistoryGetRequestSchema
>;
export type IAssetEventHistoryGetBaseResponseDto = z.infer<
  typeof AssetEventHistoryGetBaseResponseSchema
>;
export type IAssetEventHistoryGetResponseDto = z.infer<
  typeof AssetEventHistoryGetResponseSchema
>;
export type IAssetEventHistoryGetStatsResponseDto = z.infer<
  typeof AssetEventHistoryGetStatsResponseSchema
>;

/*
  Asset Export Report
*/
export type IAssetExportReportRequestDto = z.infer<
  typeof AssetExportReportRequestSchema
>;
export type IAssetExportReportFormDto = z.input<
  typeof AssetExportReportRequestSchema
>;
export type IAssetExportReportResponseDto = z.infer<
  typeof AssetExportReportResponseSchema
>;

/*
  Asset Lost / Recovered
*/
export type IMarkLostAssetFormDto = z.input<typeof MarkLostAssetRequestSchema>;
export type IMarkRecoveredAssetFormDto = z.input<
  typeof MarkRecoveredAssetRequestSchema
>;
export type ILostRecoveryAssetResponseDto = z.infer<
  typeof LostRecoveryAssetResponseSchema
>;

/*
  Asset sent for repair / to an external party, and back
*/
export type IOffsiteAssetFormDto = z.input<typeof OffsiteAssetRequestSchema>;
/** Every field the four forms use; each form config picks its own. */
export type IOffsiteAssetUIFormDto = Partial<
  Omit<IOffsiteAssetFormDto, 'assetId' | 'actionType'>
>;
