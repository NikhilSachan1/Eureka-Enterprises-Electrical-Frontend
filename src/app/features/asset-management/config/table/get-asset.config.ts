import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { IAssetGetResponseDto } from '@features/asset-management/types/asset.dto';
import { EAssetStatus } from '@features/asset-management/types/asset.enum';
import {
  IAssetHandoverOutcomeConfig,
  IAssetHolderDetail,
  IAssetHolderSummary,
  IAssetRequestResponseChoiceConfig,
  IAssetActionChoiceConfig,
  IAssetActionGroupConfig,
} from '@features/asset-management/types/asset.interface';
import { COMMON_BULK_ACTIONS, COMMON_ROW_ACTIONS } from '@shared/config';
import { ICONS } from '@shared/constants';
import {
  EButtonActionType,
  EButtonSeverity,
  EDataType,
  ETableActionTypeValue,
  IDataTableConfig,
  IDataTableHeaderConfig,
  IEnhancedTableConfig,
  IOptionDropdown,
  ITableActionConfig,
} from '@shared/types';

export const ASSET_TABLE_CONFIG: Partial<IDataTableConfig> = {
  emptyMessage: 'No asset record found.',
};

export const ASSET_TABLE_HEADER_CONFIG: Partial<IDataTableHeaderConfig>[] = [
  {
    field: 'name',
    header: 'Asset Name',
    bodyTemplate: EDataType.TEXT_WITH_SUBTITLE,
    subtitle: { field: 'assetId' },
    showImage: true,
    icon: ICONS.ASSET.BOX,
    dummyImageField: 'name',
    primaryFieldHighlight: true,
  },
  {
    field: 'serialNumber',
    header: 'Serial Number',
    showSort: false,
  },
  {
    field: 'category',
    header: 'Asset Category',
    serverSideFilterAndSortConfig: {
      filterField: 'assetCategory',
    },
    showSort: false,
  },
  {
    field: 'status',
    header: 'Asset Status',
    bodyTemplate: EDataType.STATUS,
    serverSideFilterAndSortConfig: {
      filterField: 'assetStatus',
    },
    showSort: false,
  },
  {
    // Holder, waiting request and last handover in one cell (was "Assigned To" + "Last Handover Status").
    field: 'assetAssigneeName',
    header: 'Assigned To',
    customTemplateKey: 'holderSummary',
    serverSideFilterAndSortConfig: {
      filterField: 'assetAssignee',
    },
    showSort: false,
  },
  {
    field: 'calibrationFrom',
    header: 'Calibration From',
    showSort: false,
  },
  {
    field: 'assetDocuments',
    header: 'Attachments',
    bodyTemplate: EDataType.ATTACHMENTS,
    showSort: false,
  },
  {
    field: 'calibrationDocuments',
    header: 'Calibration File',
    bodyTemplate: EDataType.ATTACHMENTS,
    showSort: false,
  },
  {
    field: 'calibrationStatus',
    header: 'Calibration Status',
    bodyTemplate: EDataType.STATUS,
    serverSideFilterAndSortConfig: {
      filterField: 'assetCalibrationStatus',
    },
    showSort: false,
  },
  {
    field: 'warrantyStatus',
    header: 'Warranty Status',
    bodyTemplate: EDataType.STATUS,
    serverSideFilterAndSortConfig: {
      filterField: 'assetWarrantyStatus',
    },
    showSort: false,
  },
];

type AssetTableRow = IAssetGetResponseDto['records'][number];

/** Checks a permission of the logged-in user. The table config is plain data, so the component passes this in. */
export type AssetPermissionChecker = (permission: string) => boolean;

/** Request types that are finished, so nothing is pending any more. */
const TERMINAL_REQUEST_EVENT_TYPES = new Set<string>([
  ETableActionTypeValue.HANDOVER_ACCEPTED,
  ETableActionTypeValue.HANDOVER_REJECTED,
  ETableActionTypeValue.HANDOVER_CANCELLED,
  ETableActionTypeValue.RETURN_ACCEPTED,
  ETableActionTypeValue.RETURN_REJECTED,
  ETableActionTypeValue.RETURN_CANCELLED,
]);

/** How each finished handover or return reads under the holder. */
const ASSET_HANDOVER_OUTCOMES: Partial<
  Record<ETableActionTypeValue, IAssetHandoverOutcomeConfig>
> = {
  [ETableActionTypeValue.HANDOVER_ACCEPTED]: {
    label: 'Handover accepted',
    tone: 'success',
    icon: ICONS.ACTIONS.CHECK,
    person: 'from',
    personLabel: 'From',
  },
  [ETableActionTypeValue.HANDOVER_REJECTED]: {
    label: 'Handover rejected',
    tone: 'danger',
    icon: ICONS.ACTIONS.TIMES,
    person: 'to',
    personLabel: 'Rejected by',
  },
  [ETableActionTypeValue.HANDOVER_CANCELLED]: {
    label: 'Handover cancelled',
    tone: 'muted',
    icon: ICONS.ACTIONS.BAN,
    person: 'createdBy',
    personLabel: 'Cancelled by',
  },
  [ETableActionTypeValue.RETURN_ACCEPTED]: {
    label: 'Returned to office',
    tone: 'success',
    icon: ICONS.SITE.BUILDING,
    person: 'createdBy',
    personLabel: 'By',
  },
  [ETableActionTypeValue.RETURN_REJECTED]: {
    label: 'Return rejected',
    tone: 'danger',
    icon: ICONS.ACTIONS.TIMES,
    person: 'createdBy',
    personLabel: 'Rejected by',
  },
  [ETableActionTypeValue.RETURN_CANCELLED]: {
    label: 'Return cancelled',
    tone: 'muted',
    icon: ICONS.ACTIONS.BAN,
    person: 'createdBy',
    personLabel: 'Cancelled by',
  },
  [ETableActionTypeValue.SENT_FOR_REPAIR]: {
    label: 'In repair',
    tone: 'info',
    icon: ICONS.SETTINGS.WRENCH,
    person: 'createdBy',
    personLabel: 'Sent by',
    details: metadata => [
      { label: 'Repair shop', value: metadata?.repairCompany },
      { label: 'City', value: metadata?.city },
    ],
  },
  [ETableActionTypeValue.REPAIR_RETURNED]: {
    label: 'Back from repair',
    tone: 'success',
    icon: ICONS.ACTIONS.CHECK,
    person: 'createdBy',
    personLabel: 'Received by',
  },
  [ETableActionTypeValue.EXTERNAL_HANDOVER]: {
    label: 'With external party',
    tone: 'info',
    icon: ICONS.COMMON.EXTERNAL_LINK,
    person: 'createdBy',
    personLabel: 'Given by',
    details: metadata => [
      { label: 'Given to', value: metadata?.recipientName },
      { label: 'Company', value: metadata?.companyName },
      { label: 'Contact', value: metadata?.recipientContact },
    ],
  },
  [ETableActionTypeValue.EXTERNAL_RETURNED]: {
    label: 'Received back',
    tone: 'success',
    icon: ICONS.ACTIONS.CHECK,
    person: 'createdBy',
    personLabel: 'Received by',
  },
};

/** Rows with a value, so an empty field is left out rather than shown blank. */
function filledDetails(
  rows: { label: string; value: string | null | undefined }[]
): IAssetHolderDetail[] {
  return rows.filter((row): row is IAssetHolderDetail => !!row.value);
}

function toFullName(
  user:
    | { firstName?: string | null; lastName?: string | null }
    | null
    | undefined
): string | null {
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(' ');
  return name || null;
}

function toInitials(name: string | null): string {
  return (name ?? '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('');
}

/** Who holds the asset, what request is waiting, and how the last one ended, for the one holder cell. */
export function buildAssetHolderSummary(
  row: AssetTableRow,
  getAvatarColor: (name: string) => string
): IAssetHolderSummary {
  const holderName = toFullName(row.assignedToUser);
  const event = row.latestEvent;
  const names = {
    from: toFullName(event?.fromUserUser),
    to: toFullName(event?.toUserUser),
    createdBy: toFullName(event?.createdByUser),
  };

  let pending: IAssetHolderSummary['activity'] = null;
  if (event?.eventType === ETableActionTypeValue.HANDOVER_INITIATED) {
    pending = {
      label: 'Handover requested',
      note: 'Awaiting response',
      details: filledDetails([{ label: 'To', value: names.to }]),
      tone: 'pending',
      icon: ICONS.ACTIONS.SEND,
    };
  } else if (event?.eventType === ETableActionTypeValue.RETURN_INITIATED) {
    pending = {
      label: 'Return to office requested',
      note: 'Awaiting approval',
      details: [],
      tone: 'pending',
      icon: ICONS.SITE.BUILDING,
    };
  }

  const outcome = event
    ? ASSET_HANDOVER_OUTCOMES[event.eventType as ETableActionTypeValue]
    : undefined;

  return {
    holderName,
    holderCode: row.assignedToUser?.employeeId ?? null,
    holderInitials: toInitials(holderName),
    holderAvatarColor: holderName ? getAvatarColor(holderName) : null,
    activity:
      pending ??
      (outcome
        ? {
            label: outcome.label,
            note: null,
            details: filledDetails([
              ...(outcome.details?.(event?.metadata ?? null) ?? []),
              { label: outcome.personLabel, value: names[outcome.person] },
            ]),
            tone: outcome.tone,
            icon: outcome.icon,
          }
        : null),
  };
}

function isHandoverPending(row: AssetTableRow): boolean {
  return (
    row.latestEvent?.eventType === ETableActionTypeValue.HANDOVER_INITIATED
  );
}

/** The holder asked to return the asset to the office and nobody has answered yet. */
export function isReturnPending(row: AssetTableRow): boolean {
  return row.latestEvent?.eventType === ETableActionTypeValue.RETURN_INITIATED;
}

/** Only one request at a time: a pending handover or return blocks every other change of holder. */
function hasPendingRequest(row: AssetTableRow): boolean {
  return isHandoverPending(row) || isReturnPending(row);
}

/** Lost and retired assets take no changes: a lost one only recovery, a retired one nothing at all. */
function getLostOrRetiredReason(row: AssetTableRow): string | undefined {
  if (row.status === EAssetStatus.LOST) {
    return 'This asset is marked as lost. Mark it as recovered first.';
  }
  if (row.status === EAssetStatus.RETIRED) {
    return 'This asset is retired and can no longer be changed.';
  }
  return undefined;
}

/** An asset out at repair or with an external party has to come back before anything else. */
function getAwayAssetReason(row: AssetTableRow): string | undefined {
  if (row.status === EAssetStatus.IN_REPAIR) {
    return 'This asset is out for repair. Mark it back from repair first.';
  }
  if (row.status === EAssetStatus.WITH_EXTERNAL_PARTY) {
    return 'This asset is with an external party. Mark it received back first.';
  }
  return undefined;
}

/** No handover, return, deallocation or retirement while lost, retired or out of the company. */
function getClosedAssetReason(row: AssetTableRow): string | undefined {
  return getLostOrRetiredReason(row) ?? getAwayAssetReason(row);
}

/** On an assigned asset only its holder sends it out or marks it back; at the office, anyone allowed. */
function getOffsiteHolderReason(
  row: AssetTableRow,
  loggedInUserId: string | null | undefined
): string | undefined {
  if (row.assignedTo && row.assignedTo !== loggedInUserId) {
    return 'Only the user this asset is assigned to can do this.';
  }
  return undefined;
}

/** Sending out: not while lost, retired, already out, or with a request waiting. */
function getSendOutDisableReason(
  row: AssetTableRow,
  loggedInUserId: string | null | undefined
): string | undefined {
  const closedReason = getClosedAssetReason(row);
  if (closedReason) {
    return closedReason;
  }
  if (hasPendingRequest(row)) {
    return 'Cancel or complete the pending handover or return first.';
  }
  return getOffsiteHolderReason(row, loggedInUserId);
}

/** Bringing back: only an asset that is out in that way. */
function getBringBackDisableReason(
  row: AssetTableRow,
  loggedInUserId: string | null | undefined,
  awayStatus: EAssetStatus,
  notAwayReason: string
): string | undefined {
  if (row.status !== awayStatus) {
    return notAwayReason;
  }
  return getOffsiteHolderReason(row, loggedInUserId);
}

function getDeleteDisableReason(row: AssetTableRow): string | undefined {
  const closedReason = getClosedAssetReason(row);
  if (closedReason) {
    return closedReason;
  }
  if (row.status === EAssetStatus.ASSIGNED) {
    return 'First deallocate the asset from the assignee before deleting.';
  }
  return undefined;
}

function getHandoverInitiateDisableReason(
  row: AssetTableRow,
  loggedInUserId: string | null | undefined
): string | undefined {
  const closedReason = getClosedAssetReason(row);
  if (closedReason) {
    return closedReason;
  }
  if (hasPendingRequest(row)) {
    return 'Request is already initiated.';
  }
  if (row.status === EAssetStatus.ASSIGNED) {
    if (!loggedInUserId || row.assignedTo !== loggedInUserId) {
      return 'Only the assigned user can initiate handover for this asset.';
    }
  }
  return undefined;
}

function getReturnToOfficeDisableReason(
  row: AssetTableRow,
  loggedInUserId: string | null | undefined
): string | undefined {
  const closedReason = getClosedAssetReason(row);
  if (closedReason) {
    return closedReason;
  }
  if (hasPendingRequest(row)) {
    return 'Request is already initiated.';
  }
  if (row.status !== EAssetStatus.ASSIGNED) {
    return 'Only an assigned asset can be returned to the office.';
  }
  if (!loggedInUserId || row.assignedTo !== loggedInUserId) {
    return 'Only the assigned user can return this asset to the office.';
  }
  return undefined;
}

/**
 * Accept and reject are the same buttons for both requests:
 * - Handover: only the target user, with the handover permission.
 * - Return to office: office staff with the return permission, but not the person returning it.
 */
function getRequestResponseDisableReason(
  row: AssetTableRow,
  loggedInUserId: string | null | undefined,
  can: AssetPermissionChecker,
  permissions: { handover: string; return: string }
): string | undefined {
  const closedReason = getClosedAssetReason(row);
  if (closedReason) {
    return closedReason;
  }
  if (isReturnPending(row)) {
    if (!can(permissions.return)) {
      return 'You are not authorized to respond to this return. Only office staff with return permission can respond.';
    }
    if (!loggedInUserId || row.latestEvent?.fromUser === loggedInUserId) {
      return 'You cannot respond to a return you initiated yourself.';
    }
    return undefined;
  }
  if (!isHandoverPending(row)) {
    return 'No handover or return request is pending.';
  }
  if (
    !can(permissions.handover) ||
    !loggedInUserId ||
    row.latestEvent?.toUser !== loggedInUserId
  ) {
    return 'You are not authorized to accept or reject this allocation. Only the assigned user can respond.';
  }
  return undefined;
}

/** Only the person who started the handover or the return can cancel it. */
function getRequestCancelDisableReason(
  row: AssetTableRow,
  loggedInUserId: string | null | undefined,
  can: AssetPermissionChecker
): string | undefined {
  const closedReason = getClosedAssetReason(row);
  if (closedReason) {
    return closedReason;
  }
  if (!hasPendingRequest(row)) {
    const eventType = row.latestEvent?.eventType;
    return eventType && TERMINAL_REQUEST_EVENT_TYPES.has(eventType)
      ? 'This request has already been completed.'
      : 'No handover or return request is pending.';
  }
  const permission = isReturnPending(row)
    ? APP_PERMISSION.ASSET.RETURN_CANCELLED
    : APP_PERMISSION.ASSET.HANDOVER_CANCELLED;
  if (
    !can(permission) ||
    !loggedInUserId ||
    row.latestEvent?.fromUser !== loggedInUserId
  ) {
    return 'You are not authorized to cancel this request. Only the user who initiated the request can cancel.';
  }
  return undefined;
}

function getDeallocateDisableReason(row: AssetTableRow): string | undefined {
  const closedReason = getClosedAssetReason(row);
  if (closedReason) {
    return closedReason;
  }
  if (row.status !== EAssetStatus.ASSIGNED) {
    return 'Asset is not allocated.';
  }
  if (isReturnPending(row)) {
    return 'A return to office is pending. Accept, reject or cancel it first.';
  }
  return undefined;
}

/** Mirrors the backend: a lost or retired asset, or one with a pending request, cannot be marked lost. */
function getMarkLostDisableReason(row: AssetTableRow): string | undefined {
  if (row.status === EAssetStatus.LOST) {
    return 'This asset is already marked as lost.';
  }
  if (row.status === EAssetStatus.RETIRED) {
    return 'A retired asset cannot be marked as lost.';
  }
  if (hasPendingRequest(row)) {
    return 'Cancel or complete the pending handover or return first.';
  }
  return undefined;
}

/** The backend keeps the assignee on retire, so the asset has to be deallocated first. */
function getRetireDisableReason(row: AssetTableRow): string | undefined {
  const closedReason = getClosedAssetReason(row);
  if (closedReason) {
    return closedReason;
  }
  if (hasPendingRequest(row)) {
    return 'Cancel or complete the pending handover or return first.';
  }
  if (row.status === EAssetStatus.ASSIGNED) {
    return 'First deallocate the asset from the assignee before retiring.';
  }
  return undefined;
}

/** A dropdown option the user may not pick, keeping the reason visible under it. */
function toChoiceOption(
  label: string,
  value: EButtonActionType,
  hint: string,
  disabledReason: string | undefined
): IOptionDropdown {
  return {
    label,
    value,
    disabled: !!disabledReason,
    disabledReason: disabledReason ?? hint,
  };
}

/** Undefined while one option is open; otherwise the shared reason, or `fallback` when they differ. */
function getAllOptionsBlockedReason(
  options: IOptionDropdown[],
  fallback: string
): string | undefined {
  if (options.some(option => !option.disabled)) {
    return undefined;
  }
  const reasons = new Set(options.map(option => option.disabledReason));
  return reasons.size === 1 ? options[0].disabledReason : fallback;
}

/** The option a dropdown starts on: the first one the user may pick. */
export function getFirstOpenOptionValue(
  options: IOptionDropdown[]
): EButtonActionType | null {
  return (
    (options.find(option => !option.disabled)?.value as EButtonActionType) ??
    null
  );
}

/** Anyone who may accept, reject or cancel a handover or a return sees "Respond to Request". */
const ASSET_REQUEST_RESPONSE_PERMISSIONS = [
  APP_PERMISSION.ASSET.HANDOVER_ACCEPTED,
  APP_PERMISSION.ASSET.HANDOVER_REJECTED,
  APP_PERMISSION.ASSET.HANDOVER_CANCELLED,
  APP_PERMISSION.ASSET.RETURN_ACCEPTED,
  APP_PERMISSION.ASSET.RETURN_REJECTED,
  APP_PERMISSION.ASSET.RETURN_CANCELLED,
] as const;

/** The answers "Respond to Request" offers; texts differ for a handover and a return to office. */
export const ASSET_REQUEST_RESPONSE_CHOICES: IAssetRequestResponseChoiceConfig[] =
  [
    {
      action: EButtonActionType.HANDOVER_ACCEPTED,
      handoverLabel: 'Accept handover',
      returnLabel: 'Accept return',
      handoverHint: 'You take responsibility for this asset.',
      returnHint:
        'Confirm the asset is back at the office. It becomes available again.',
      icon: ICONS.ACTIONS.CHECK_CIRCLE,
      severity: EButtonSeverity.SUCCESS,
    },
    {
      action: EButtonActionType.HANDOVER_REJECTED,
      handoverLabel: 'Reject handover',
      returnLabel: 'Reject return',
      handoverHint: 'The asset stays with the current holder.',
      returnHint: 'The asset stays with the current holder.',
      icon: ICONS.ACTIONS.TIMES,
      severity: EButtonSeverity.DANGER,
    },
    {
      action: EButtonActionType.HANDOVER_CANCELLED,
      handoverLabel: 'Cancel handover',
      returnLabel: 'Cancel return',
      handoverHint:
        'Withdraw your handover. The asset stays with the current holder.',
      returnHint: 'Withdraw your return request. The asset stays with you.',
      icon: ICONS.ACTIONS.BAN,
      severity: EButtonSeverity.WARNING,
    },
  ];

/** Accept, reject and cancel for the asset's pending request, each blocked one with its reason. */
export function buildAssetRequestResponseOptions(
  row: AssetTableRow,
  loggedInUserId: string | null | undefined,
  can: AssetPermissionChecker
): IOptionDropdown[] {
  const forReturn = isReturnPending(row);
  const reasons: Partial<Record<EButtonActionType, string | undefined>> = {
    [EButtonActionType.HANDOVER_ACCEPTED]: getRequestResponseDisableReason(
      row,
      loggedInUserId,
      can,
      {
        handover: APP_PERMISSION.ASSET.HANDOVER_ACCEPTED,
        return: APP_PERMISSION.ASSET.RETURN_ACCEPTED,
      }
    ),
    [EButtonActionType.HANDOVER_REJECTED]: getRequestResponseDisableReason(
      row,
      loggedInUserId,
      can,
      {
        handover: APP_PERMISSION.ASSET.HANDOVER_REJECTED,
        return: APP_PERMISSION.ASSET.RETURN_REJECTED,
      }
    ),
    [EButtonActionType.HANDOVER_CANCELLED]: getRequestCancelDisableReason(
      row,
      loggedInUserId,
      can
    ),
  };
  return ASSET_REQUEST_RESPONSE_CHOICES.map(choice =>
    toChoiceOption(
      forReturn ? choice.returnLabel : choice.handoverLabel,
      choice.action,
      forReturn ? choice.returnHint : choice.handoverHint,
      reasons[choice.action]
    )
  );
}

/** Open while a request is pending and this user may take at least one of accept, reject or cancel. */
function getRequestRespondDisableReason(
  row: AssetTableRow,
  loggedInUserId: string | null | undefined,
  can: AssetPermissionChecker
): string | undefined {
  if (!hasPendingRequest(row) || getClosedAssetReason(row)) {
    // Says whether nothing is pending, the last request already finished, or the asset is closed.
    return getRequestCancelDisableReason(row, loggedInUserId, can);
  }
  return getAllOptionsBlockedReason(
    buildAssetRequestResponseOptions(row, loggedInUserId, can),
    'Only the receiver can accept or reject this request, and only the person who started it can cancel it.'
  );
}

/** Every way the asset leaves its holder. */
const ASSET_HAND_OVER_CHOICES: IAssetActionChoiceConfig[] = [
  {
    action: EButtonActionType.HANDOVER_INITIATE,
    label: 'Hand over to employee',
    hint: 'The employee accepts or rejects it. Attach photos of its condition.',
    icon: ICONS.ACTIONS.SEND,
    severity: EButtonSeverity.SUCCESS,
    permission: APP_PERMISSION.ASSET.HANDOVER_INITIATE,
    disableReason: getHandoverInitiateDisableReason,
  },
  {
    action: EButtonActionType.RETURN_TO_OFFICE,
    label: 'Hand over to office',
    hint: 'Office staff accept or reject the return. It stays with you until then.',
    icon: ICONS.SITE.BUILDING,
    severity: EButtonSeverity.INFO,
    permission: APP_PERMISSION.ASSET.RETURN_INITIATE,
    disableReason: getReturnToOfficeDisableReason,
  },
  {
    action: EButtonActionType.EXTERNAL_HANDOVER,
    label: 'Hand over to external party',
    hint: 'Given to someone without a portal account. Record their name, contact and company.',
    icon: ICONS.COMMON.EXTERNAL_LINK,
    severity: EButtonSeverity.INFO,
    permission: APP_PERMISSION.ASSET.EXTERNAL_HANDOVER,
    disableReason: getSendOutDisableReason,
  },
  {
    action: EButtonActionType.SEND_FOR_REPAIR,
    label: 'Send for repair',
    hint: 'Goes to an outside repair company. Record the company, city and issue.',
    icon: ICONS.SETTINGS.WRENCH,
    severity: EButtonSeverity.WARNING,
    permission: APP_PERMISSION.ASSET.SEND_FOR_REPAIR,
    disableReason: getSendOutDisableReason,
  },
];

/** Every way the asset comes back. */
const ASSET_TAKE_BACK_CHOICES: IAssetActionChoiceConfig[] = [
  {
    action: EButtonActionType.BACK_FROM_REPAIR,
    label: 'Back from repair',
    hint: 'The repaired asset is back with its holder, or at the office.',
    icon: ICONS.ACTIONS.CHECK_CIRCLE,
    severity: EButtonSeverity.SUCCESS,
    permission: APP_PERMISSION.ASSET.REPAIR_RETURNED,
    disableReason: (row, loggedInUserId) =>
      getBringBackDisableReason(
        row,
        loggedInUserId,
        EAssetStatus.IN_REPAIR,
        'Only an asset sent for repair can be marked back.'
      ),
  },
  {
    action: EButtonActionType.EXTERNAL_RETURN,
    label: 'Received back from external party',
    hint: 'The asset is back with its holder, or at the office.',
    icon: ICONS.COMMON.UNDO,
    severity: EButtonSeverity.SUCCESS,
    permission: APP_PERMISSION.ASSET.EXTERNAL_RETURNED,
    disableReason: (row, loggedInUserId) =>
      getBringBackDisableReason(
        row,
        loggedInUserId,
        EAssetStatus.WITH_EXTERNAL_PARTY,
        'Only an asset with an external party can be received back.'
      ),
  },
  {
    action: EButtonActionType.DEALLOCATE,
    label: 'Deallocate from employee',
    hint: 'Taken back from its assignee straight to the office, without their answer.',
    icon: ICONS.ACTIONS.TIMES,
    severity: EButtonSeverity.DANGER,
    permission: APP_PERMISSION.ASSET.DEALLOCATE,
    disableReason: getDeallocateDisableReason,
  },
];

/** Real status changes, not a move between people. */
const ASSET_STATUS_CHANGE_CHOICES: IAssetActionChoiceConfig[] = [
  {
    action: EButtonActionType.MARK_LOST,
    label: 'Mark as lost',
    hint: 'Taken off its assignee and marked lost. Record what happened.',
    icon: ICONS.COMMON.EXCLAMATION_TRIANGLE,
    severity: EButtonSeverity.DANGER,
    permission: APP_PERMISSION.ASSET.MARK_LOST,
    disableReason: getMarkLostDisableReason,
  },
  {
    action: EButtonActionType.MARK_RECOVERED,
    label: 'Mark as recovered',
    hint: 'The asset is found and becomes available again.',
    icon: ICONS.ACTIONS.CHECK_CIRCLE,
    severity: EButtonSeverity.SUCCESS,
    permission: APP_PERMISSION.ASSET.MARK_RECOVERED,
    disableReason: row =>
      row.status !== EAssetStatus.LOST
        ? 'Only an asset marked as lost can be recovered.'
        : undefined,
  },
  {
    action: EButtonActionType.RETIRED,
    label: 'Retire asset',
    hint: 'Permanently taken out of service. This cannot be undone.',
    icon: ICONS.ACTIONS.TIMES,
    severity: EButtonSeverity.DANGER,
    permission: APP_PERMISSION.ASSET.RETIRE,
    disableReason: getRetireDisableReason,
  },
];

/**
 * The grouped row actions. A new way out or back (or a new status) is one more choice in its
 * group plus its form in the group-action dialog: no new row action.
 */
export const ASSET_ACTION_GROUPS: Partial<
  Record<EButtonActionType, IAssetActionGroupConfig>
> = {
  [EButtonActionType.HAND_OVER]: {
    tooltip: 'Hand Over',
    fieldLabel: 'Hand over to',
    choices: ASSET_HAND_OVER_CHOICES,
    blockedReason: 'This asset cannot be handed over by you right now.',
  },
  [EButtonActionType.TAKE_BACK]: {
    tooltip: 'Take Back',
    fieldLabel: 'Take back',
    choices: ASSET_TAKE_BACK_CHOICES,
    blockedReason: 'There is nothing to take back for this asset right now.',
  },
  [EButtonActionType.CHANGE_STATUS]: {
    tooltip: 'Change Status',
    fieldLabel: 'New Status',
    choices: ASSET_STATUS_CHANGE_CHOICES,
    blockedReason: 'No status change is possible for this asset right now.',
  },
};

/** Every option of every group, to look one up by its action. */
export const ASSET_ACTION_CHOICES: IAssetActionChoiceConfig[] = Object.values(
  ASSET_ACTION_GROUPS
).flatMap(group => group?.choices ?? []);

/** The options of a group this user may pick, each blocked one with its reason. */
export function buildAssetGroupActionOptions(
  group: IAssetActionGroupConfig,
  row: AssetTableRow,
  loggedInUserId: string | null | undefined,
  can: AssetPermissionChecker
): IOptionDropdown[] {
  return group.choices
    .filter(({ permission }) => can(permission))
    .map(choice =>
      toChoiceOption(
        choice.label,
        choice.action,
        choice.hint,
        choice.disableReason(row, loggedInUserId)
      )
    );
}

/** Open while this user may pick at least one option of the group on this asset. */
function getGroupActionDisableReason(
  group: IAssetActionGroupConfig,
  row: AssetTableRow,
  loggedInUserId: string | null | undefined,
  can: AssetPermissionChecker
): string | undefined {
  if (row.status === EAssetStatus.RETIRED) {
    return getClosedAssetReason(row);
  }
  return getAllOptionsBlockedReason(
    buildAssetGroupActionOptions(group, row, loggedInUserId, can),
    hasPendingRequest(row)
      ? 'Cancel or complete the pending handover or return first.'
      : group.blockedReason
  );
}

/** The row action of a group, shown when the user holds any of its permissions. */
function buildAssetGroupRowAction(
  id: EButtonActionType,
  loggedInUserId: string | undefined | null,
  can: AssetPermissionChecker
): Partial<ITableActionConfig<AssetTableRow>> {
  const group = ASSET_ACTION_GROUPS[id];
  if (!group) {
    return { id, hideWhen: () => true };
  }
  return {
    id,
    tooltip: group.tooltip,
    permission: group.choices.map(({ permission }) => permission),
    disableWhen: row =>
      getGroupActionDisableReason(group, row, loggedInUserId, can) !==
      undefined,
    disableReason: row =>
      getGroupActionDisableReason(group, row, loggedInUserId, can),
  };
}

export function buildAssetTableRowActionsConfig(
  loggedInUserId: string | undefined | null,
  can: AssetPermissionChecker
): Partial<ITableActionConfig<IAssetGetResponseDto['records'][number]>>[] {
  return [
    {
      ...COMMON_ROW_ACTIONS.VIEW,
      tooltip: 'View Asset Details',
      permission: [APP_PERMISSION.ASSET.VIEW_DETAIL],
    },
    {
      id: EButtonActionType.QR_CODE,
      tooltip: 'Download QR Code',
      permission: [APP_PERMISSION.ASSET.QR_CODE],
    },
    {
      id: EButtonActionType.DOWNLOAD,
      tooltip: 'Export Asset Report',
      permission: [APP_PERMISSION.ASSET.EXPORT],
    },
    {
      id: EButtonActionType.EVENT_HISTORY,
      tooltip: 'View Event History',
      permission: [APP_PERMISSION.ASSET.EVENT_HISTORY],
    },
    buildAssetGroupRowAction(EButtonActionType.HAND_OVER, loggedInUserId, can),
    buildAssetGroupRowAction(EButtonActionType.TAKE_BACK, loggedInUserId, can),
    {
      id: EButtonActionType.HANDOVER_RESPOND,
      tooltip: 'Respond to Request',
      permission: [...ASSET_REQUEST_RESPONSE_PERMISSIONS],
      disableWhen: row =>
        getRequestRespondDisableReason(row, loggedInUserId, can) !== undefined,
      disableReason: row =>
        getRequestRespondDisableReason(row, loggedInUserId, can),
    },
    buildAssetGroupRowAction(
      EButtonActionType.CHANGE_STATUS,
      loggedInUserId,
      can
    ),
    {
      ...COMMON_ROW_ACTIONS.EDIT,
      tooltip: 'Edit Asset',
      permission: [APP_PERMISSION.ASSET.EDIT],
      // Details may still be corrected while the asset is out for repair or with an external party.
      disableWhen: row => getLostOrRetiredReason(row) !== undefined,
      disableReason: row => getLostOrRetiredReason(row),
    },
    {
      ...COMMON_ROW_ACTIONS.DELETE,
      tooltip: 'Delete Asset',
      permission: [APP_PERMISSION.ASSET.DELETE],
      disableWhen: row => getDeleteDisableReason(row) !== undefined,
      disableReason: row => getDeleteDisableReason(row),
    },
  ];
}

export const ASSET_TABLE_BULK_ACTIONS_CONFIG: Partial<
  ITableActionConfig<IAssetGetResponseDto['records'][number]>
>[] = [
  {
    id: EButtonActionType.QR_CODE,
    label: 'Print QR',
    tooltip: 'Print QR codes for selected assets',
    permission: [APP_PERMISSION.ASSET.QR_CODE],
  },
  {
    id: EButtonActionType.DOWNLOAD,
    label: 'Export',
    tooltip: 'Export selected assets as PDF',
    permission: [APP_PERMISSION.ASSET.EXPORT],
  },
  {
    ...COMMON_BULK_ACTIONS.DELETE,
    tooltip: 'Delete Selected Asset',
    permission: [APP_PERMISSION.ASSET.DELETE],
    disableWhen: row => getDeleteDisableReason(row) !== undefined,
    disableReason: row => getDeleteDisableReason(row),
  },
];

export function createAssetTableEnhancedConfig(
  loggedInUserId: string | undefined | null,
  can: AssetPermissionChecker
): IEnhancedTableConfig<IAssetGetResponseDto['records'][number]> {
  return {
    tableConfig: ASSET_TABLE_CONFIG,
    headers: ASSET_TABLE_HEADER_CONFIG,
    rowActions: buildAssetTableRowActionsConfig(loggedInUserId, can),
    bulkActions: ASSET_TABLE_BULK_ACTIONS_CONFIG,
  };
}
