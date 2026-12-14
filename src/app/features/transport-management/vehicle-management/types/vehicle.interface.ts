import { EButtonActionType, EButtonSeverity } from '@shared/types';
import {
  IvehicleActionUIFormDto,
  IVehicleDetailGetResponseDto,
  IVehicleEventHistoryGetBaseResponseDto,
  IVehicleGetBaseResponseDto,
} from './vehicle.dto';

export interface IVehicle
  extends Pick<
    IVehicleGetBaseResponseDto,
    'id' | 'status' | 'insuranceStatus' | 'pucStatus' | 'latestEvent'
  > {
  vehicleNumber: string;
  vehicleName: string;
  vehicleAssigneeName: string | null;
  vehicleAssigneeCode: string | null;
  vehicleDocuments: string[];
  serviceStatus: string;
  petroCardNumber: string | null;
  petroCardName: string | null;
  originalRawData: IVehicleGetBaseResponseDto;
  /** Holder, pending request and last handover, shown together in one cell. */
  holderSummary: IVehicleHolderSummary;
}

export interface IVehicleDetailResolverResponse
  extends IVehicleDetailGetResponseDto {
  preloadedFiles?: File[];
}

export interface IVehicleEventHistory
  extends Omit<
    IVehicleEventHistoryGetBaseResponseDto,
    | 'vehicleMasterId'
    | 'fromUserId'
    | 'toUserId'
    | 'updatedAt'
    | 'vehicle'
    | 'metadata'
    | 'id'
    | 'createdById'
    | 'createdByUser'
    | 'fromUserDetails'
    | 'toUserDetails'
  > {
  remarks: string;
  // From User - who transferred the vehicle
  fromUserName: string | null;
  fromUserCode: string | null;
  // To User - who received the vehicle
  toUserName: string | null;
  toUserCode: string | null;
  // Created By - who created this event
  createdByName: string;
  createdByCode: string;
}

/** One option of a grouped row action (Hand Over, Take Back), with who may pick it and when. */
export interface IVehicleActionChoiceConfig {
  action: EButtonActionType;
  label: string;
  /** Shown under the option while it is allowed. */
  hint: string;
  icon: string;
  severity: EButtonSeverity;
  permission: string;
  /** Why this vehicle cannot take the option now; undefined when it can. */
  disableReason: (
    row: IVehicleGetBaseResponseDto,
    loggedInUserId: string | null | undefined
  ) => string | undefined;
}

/** A grouped row action (Hand Over, Take Back): its options, and how its dialog reads. */
export interface IVehicleActionGroupConfig {
  /** Row action tooltip, e.g. "Hand Over". */
  tooltip: string;
  /** Label of the dropdown in the dialog, e.g. "Hand over to". */
  fieldLabel: string;
  choices: IVehicleActionChoiceConfig[];
  /** Shown on the row action when every option is blocked for different reasons. */
  blockedReason: string;
}

/** The grouped action dialog form: just the picked option; its own form sits below it. */
export interface IGroupActionVehicleFormDto {
  action: EButtonActionType | null;
}

/** Accept / reject / cancel of a pending handover or return, as offered by "Respond to Request". */
export interface IVehicleRequestResponseChoiceConfig {
  action: EButtonActionType;
  handoverLabel: string;
  returnLabel: string;
  handoverHint: string;
  returnHint: string;
  icon: string;
  severity: EButtonSeverity;
}

/** The handover/return action form; `responseAction` is only used by "Respond to Request" and is not sent. */
export type IVehicleActionDialogFormDto = IvehicleActionUIFormDto & {
  responseAction?: EButtonActionType | null;
};

/** Colour of the activity line in the holder cell: pending while a request waits. */
export type IVehicleHolderTone = 'success' | 'danger' | 'muted' | 'pending';

/** How the holder cell sums up a vehicle: who has it, what is waiting, and how the last request ended. */
export interface IVehicleHolderSummary {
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
    /** Labelled facts, one per line, e.g. "Rejected by". */
    details: IVehicleHolderDetail[];
    tone: IVehicleHolderTone;
    icon: string;
  } | null;
}

/** One labelled fact in the holder cell's activity card. */
export interface IVehicleHolderDetail {
  label: string;
  value: string;
}

/** Text and colour for a finished handover or return in the holder cell. */
export interface IVehicleHandoverOutcomeConfig {
  label: string;
  tone: Exclude<IVehicleHolderTone, 'pending'>;
  icon: string;
  /** Which person the detail row names. */
  person: 'from' | 'to' | 'createdBy';
  /** Label of that row, e.g. "From" or "Rejected by". */
  personLabel: string;
}
