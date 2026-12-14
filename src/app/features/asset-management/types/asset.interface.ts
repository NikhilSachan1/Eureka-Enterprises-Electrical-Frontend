import {
  EButtonActionType,
  EButtonSeverity,
  ETableActionTypeValue,
  IFormConfig,
} from '@shared/types';
import {
  IActionAssetUIFormDto,
  IAssetDetailGetResponseDto,
  IAssetEventHistoryGetBaseResponseDto,
  IAssetGetBaseResponseDto,
  IOffsiteAssetUIFormDto,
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
  /** Where a repair or external-party event sent the asset; null for other events. */
  offsiteDetails: IAssetOffsiteDetails | null;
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

/** One labelled line in the remarks cell, e.g. "Contact: 9876543210" (with a tel: link). */
export interface IAssetOffsiteDetailRow {
  label: string;
  value: string | null | undefined;
  href?: string | null;
}

/** Repair / external-party event details for the remarks cell. */
export interface IAssetOffsiteDetails {
  rows: IAssetOffsiteDetailRow[];
  /** Label for the free text under the rows: "Issue" for repair, "Remark" otherwise. */
  noteLabel: string;
}

/** What was recorded when an asset was marked lost or recovered (from the event metadata). */
export interface IAssetLossDetails {
  reason: string | null;
  /** Charged to the previous assignee when marked lost. */
  recoveryAmount: number | null;
  /** Credited back to them when recovered. */
  refundedAmount: number | null;
}

/** One option of a grouped row action (Hand Over, Take Back, Change Status), with who may pick it and when. */
export interface IAssetActionChoiceConfig {
  action: EButtonActionType;
  label: string;
  /** Shown under the option while it is allowed. */
  hint: string;
  icon: string;
  severity: EButtonSeverity;
  permission: string;
  /** Why this asset cannot take the option now; undefined when it can. */
  disableReason: (
    row: IAssetGetBaseResponseDto,
    loggedInUserId: string | null | undefined
  ) => string | undefined;
}

/** A send-out or bring-back action (repair, external party): the event it sends and its form. */
export interface IOffsiteAssetActionConfig {
  eventType: ETableActionTypeValue;
  formConfig: IFormConfig<IOffsiteAssetUIFormDto>;
  loader: { title: string; message: string };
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

/** A grouped row action (Hand Over, Take Back, Change Status): its options, and how its dialog reads. */
export interface IAssetActionGroupConfig {
  /** Row action tooltip, e.g. "Hand Over". */
  tooltip: string;
  /** Label of the dropdown in the dialog, e.g. "Hand over to". */
  fieldLabel: string;
  choices: IAssetActionChoiceConfig[];
  /** Shown on the row action when every option is blocked for different reasons. */
  blockedReason: string;
}

/** The grouped action dialog form: just the picked option; that option's own form sits below it. */
export interface IGroupActionAssetFormDto {
  action: EButtonActionType | null;
}

/** The handover/return action form; `responseAction` is only used by "Respond to Request" and is not sent. */
export type IActionAssetDialogFormDto = IActionAssetUIFormDto & {
  responseAction?: EButtonActionType | null;
};

/** Colour of the activity line in the holder cell: pending while a request waits, info while the asset is out (repair, external party). */
export type IAssetHolderTone =
  | 'success'
  | 'danger'
  | 'muted'
  | 'info'
  | 'pending';

/** How the holder cell sums up an asset: who has it, what is waiting, and how the last request ended. */
export interface IAssetHolderSummary {
  holderName: string | null;
  holderCode: string | null;
  /** First letters of the holder's name for the avatar; empty when nobody holds it. */
  holderInitials: string;
  /** Avatar background (hex, no '#'): the colour the app gives this name everywhere. */
  holderAvatarColor: string | null;
  /** The request waiting for an answer, or else how the last handover or return ended. */
  activity: {
    label: string;
    /** Short state under the label, e.g. "Awaiting response". */
    note: string | null;
    /** Labelled facts, one per line, e.g. Repair shop / City / Sent by. */
    details: IAssetHolderDetail[];
    tone: IAssetHolderTone;
    icon: string;
  } | null;
}

/** One labelled fact in the holder cell's activity card. */
export interface IAssetHolderDetail {
  label: string;
  value: string;
}

/** Text and colour for a finished handover or return in the holder cell. */
export interface IAssetHandoverOutcomeConfig {
  label: string;
  tone: Exclude<IAssetHolderTone, 'pending'>;
  icon: string;
  /** Which person the last detail row names. */
  person: 'from' | 'to' | 'createdBy';
  /** Label of that row, e.g. "From" or "Sent by". */
  personLabel: string;
  /** Rows taken from the event's details, e.g. repair shop and city; empty values are dropped. */
  details?: (
    metadata: NonNullable<IAssetGetBaseResponseDto['latestEvent']>['metadata']
  ) => { label: string; value: string | null | undefined }[];
}
