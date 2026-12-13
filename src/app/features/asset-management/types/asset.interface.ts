import { EButtonActionType, EButtonSeverity } from '@shared/types';
import {
  IActionAssetUIFormDto,
  IAssetDetailGetResponseDto,
  IAssetEventHistoryGetBaseResponseDto,
  IAssetGetBaseResponseDto,
} from './asset.dto';

export interface IAsset
  extends Omit<
    IAssetGetBaseResponseDto,
    | 'model'
    | 'assetType'
    | 'calibrationFrequency'
    | 'calibrationStartDate'
    | 'calibrationEndDate'
    | 'purchaseDate'
    | 'vendorName'
    | 'warrantyStartDate'
    | 'warrantyEndDate'
    | 'additionalData'
    | 'remarks'
    | 'assignedTo'
    | 'assignedToUser'
    | 'createdAt'
    | 'updatedAt'
    | 'documentKeys'
    | 'calibrationDocumentKeys'
  > {
  // Assigned user details - shows who currently has this asset
  assetAssigneeName: string | null;
  assetAssigneeCode: string | null;
  originalRawData: IAssetGetBaseResponseDto;
  assetDocuments: string[];
  calibrationDocuments: string[];
  /** Holder, pending request and last handover, shown together in one cell. */
  holderSummary: IAssetHolderSummary;
}

export interface IAssetDetailResolverResponse
  extends IAssetDetailGetResponseDto {
  preloadedFiles?: File[];
  preloadedCalibrationFiles?: File[];
}

export interface IAssetEventHistory
  extends Omit<
    IAssetEventHistoryGetBaseResponseDto,
    | 'assetMasterId'
    | 'fromUserId'
    | 'toUserId'
    | 'updatedAt'
    | 'asset'
    | 'metadata'
    | 'id'
    | 'createdById'
    | 'createdByUser'
    | 'fromUserDetails'
    | 'toUserDetails'
  > {
  remarks: string;
  /** Raw event type (e.g. LOST); `eventType` holds the display label. */
  eventTypeCode: string;
  lossDetails: IAssetLossDetails | null;
  // From User - who transferred the asset
  fromUserName: string | null;
  fromUserCode: string | null;
  // To User - who received the asset
  toUserName: string | null;
  toUserCode: string | null;
  // Created By - who created this event
  createdByName: string;
  createdByCode: string;
}

/** What was recorded when an asset was marked lost or recovered (from the event metadata). */
export interface IAssetLossDetails {
  reason: string | null;
  /** Charged to the previous assignee when marked lost. */
  recoveryAmount: number | null;
  /** Credited back to them when recovered. */
  refundedAmount: number | null;
}

/** A status the "Change Status" dropdown offers, with who may set it and when. */
export interface IAssetStatusChangeChoiceConfig {
  action: EButtonActionType;
  label: string;
  /** Shown under the option while it is allowed. */
  hint: string;
  icon: string;
  severity: EButtonSeverity;
  permission: string;
  /** Why this asset cannot take the status now; undefined when it can. */
  disableReason: (row: IAssetGetBaseResponseDto) => string | undefined;
}

/** Accept / reject / cancel of a pending handover or return, as offered by "Respond to Request". */
export interface IAssetRequestResponseChoiceConfig {
  action: EButtonActionType;
  handoverLabel: string;
  returnLabel: string;
  handoverHint: string;
  returnHint: string;
  icon: string;
  severity: EButtonSeverity;
}

/** The "Change Status" dialog form: just the picked status, the status's own form sits below it. */
export interface IChangeStatusAssetFormDto {
  status: EButtonActionType | null;
}

/** The handover/return action form; `responseAction` is only used by "Respond to Request" and is not sent. */
export type IActionAssetDialogFormDto = IActionAssetUIFormDto & {
  responseAction?: EButtonActionType | null;
};

/** How the holder cell sums up an asset: who has it, what is waiting, and how the last request ended. */
export interface IAssetHolderSummary {
  holderName: string | null;
  holderCode: string | null;
  /** First letters of the holder's name for the avatar; empty when nobody holds it. */
  holderInitials: string;
  /** A handover or return waiting for an answer. */
  pending: { kind: 'handover' | 'return'; text: string } | null;
  /** The last finished handover or return. */
  lastEvent: {
    label: string;
    detail: string | null;
    tone: 'success' | 'danger' | 'muted';
  } | null;
}

/** Text and colour for a finished handover or return in the holder cell. */
export interface IAssetHandoverOutcomeConfig {
  label: string;
  tone: 'success' | 'danger' | 'muted';
  /** Which person the detail line names. */
  person: 'from' | 'to' | 'createdBy';
  /** Word before that person, e.g. "by" or "from". */
  prefix: string;
}
