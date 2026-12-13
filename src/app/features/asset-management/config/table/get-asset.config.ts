import { APP_PERMISSION } from '@core/constants/app-permission.constant';
import { IAssetGetResponseDto } from '@features/asset-management/types/asset.dto';
import { EAssetStatus } from '@features/asset-management/types/asset.enum';
import {
  IAssetHandoverOutcomeConfig,
  IAssetHolderSummary,
  IAssetRequestResponseChoiceConfig,
  IAssetStatusChangeChoiceConfig,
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
    person: 'from',
    prefix: 'from',
  },
  [ETableActionTypeValue.HANDOVER_REJECTED]: {
    label: 'Handover rejected',
    tone: 'danger',
    person: 'to',
    prefix: 'by',
  },
  [ETableActionTypeValue.HANDOVER_CANCELLED]: {
    label: 'Handover cancelled',
    tone: 'muted',
    person: 'createdBy',
    prefix: 'by',
  },
  [ETableActionTypeValue.RETURN_ACCEPTED]: {
    label: 'Returned to office',
    tone: 'success',
    person: 'createdBy',
    prefix: 'by',
  },
  [ETableActionTypeValue.RETURN_REJECTED]: {
    label: 'Return rejected',
    tone: 'danger',
    person: 'createdBy',
    prefix: 'by',
  },
  [ETableActionTypeValue.RETURN_CANCELLED]: {
    label: 'Return cancelled',
    tone: 'muted',
    person: 'createdBy',
    prefix: 'by',
  },
};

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

/**
 * Status text for the asset list. An AVAILABLE asset whose last event is an accepted return to
 * office reads "At Office" (purple tag). Any other AVAILABLE asset (new, deallocated, recovered)
 * stays "Available". The backend status stays AVAILABLE either way.
 */
export function getAssetStatusLabel(
  row: AssetTableRow,
  configuredLabel: string
): string {
  const returnedToOffice =
    row.status === EAssetStatus.AVAILABLE &&
    row.latestEvent?.eventType === ETableActionTypeValue.RETURN_ACCEPTED;
  return returnedToOffice ? 'At Office' : configuredLabel;
}

/** Who holds the asset, what request is waiting, and how the last one ended, for the one holder cell. */
export function buildAssetHolderSummary(
  row: AssetTableRow
): IAssetHolderSummary {
  const holderName = toFullName(row.assignedToUser);
  const event = row.latestEvent;
  const names = {
    from: toFullName(event?.fromUserUser),
    to: toFullName(event?.toUserUser),
    createdBy: toFullName(event?.createdByUser),
  };

  let pending: IAssetHolderSummary['pending'] = null;
  if (event?.eventType === ETableActionTypeValue.HANDOVER_INITIATED) {
    pending = {
      kind: 'handover',
      text: names.to ? `Handover to ${names.to}` : 'Handover pending',
    };
  } else if (event?.eventType === ETableActionTypeValue.RETURN_INITIATED) {
    pending = { kind: 'return', text: 'Return to office' };
  }

  const outcome = event
    ? ASSET_HANDOVER_OUTCOMES[event.eventType as ETableActionTypeValue]
    : undefined;
  const person = outcome ? names[outcome.person] : null;

  return {
    holderName,
    holderCode: row.assignedToUser?.employeeId ?? null,
    holderInitials: toInitials(holderName),
    pending,
    lastEvent: outcome
      ? {
          label: outcome.label,
          detail: person ? `${outcome.prefix} ${person}` : null,
          tone: outcome.tone,
        }
      : null,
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
function getClosedAssetReason(row: AssetTableRow): string | undefined {
  if (row.status === EAssetStatus.LOST) {
    return 'This asset is marked as lost. Mark it as recovered first.';
  }
  if (row.status === EAssetStatus.RETIRED) {
    return 'This asset is retired and can no longer be changed.';
  }
  return undefined;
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

/**
 * Statuses offered by "Change Status". A new one (sent for service, given to a third party, ...)
 * is one more entry here plus its form in the change-status dialog: no new row action.
 */
export const ASSET_STATUS_CHANGE_CHOICES: IAssetStatusChangeChoiceConfig[] = [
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

/** The statuses this user may set, each blocked one with its reason. */
export function buildAssetStatusChangeOptions(
  row: AssetTableRow,
  can: AssetPermissionChecker
): IOptionDropdown[] {
  return ASSET_STATUS_CHANGE_CHOICES.filter(({ permission }) =>
    can(permission)
  ).map(choice =>
    toChoiceOption(
      choice.label,
      choice.action,
      choice.hint,
      choice.disableReason(row)
    )
  );
}

/** Open while this user may set at least one status on the asset. */
function getStatusChangeDisableReason(
  row: AssetTableRow,
  can: AssetPermissionChecker
): string | undefined {
  if (row.status === EAssetStatus.RETIRED) {
    return getClosedAssetReason(row);
  }
  return getAllOptionsBlockedReason(
    buildAssetStatusChangeOptions(row, can),
    hasPendingRequest(row)
      ? 'Cancel or complete the pending handover or return first.'
      : 'No status change is possible for this asset right now.'
  );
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
    {
      id: EButtonActionType.HANDOVER_INITIATE,
      tooltip: 'Handover Asset',
      permission: [APP_PERMISSION.ASSET.HANDOVER_INITIATE],
      disableWhen: row =>
        getHandoverInitiateDisableReason(row, loggedInUserId) !== undefined,
      disableReason: row =>
        getHandoverInitiateDisableReason(row, loggedInUserId),
    },
    {
      id: EButtonActionType.RETURN_TO_OFFICE,
      tooltip: 'Return to Office',
      permission: [APP_PERMISSION.ASSET.RETURN_INITIATE],
      disableWhen: row =>
        getReturnToOfficeDisableReason(row, loggedInUserId) !== undefined,
      disableReason: row => getReturnToOfficeDisableReason(row, loggedInUserId),
    },
    {
      id: EButtonActionType.HANDOVER_RESPOND,
      tooltip: 'Respond to Request',
      permission: [...ASSET_REQUEST_RESPONSE_PERMISSIONS],
      disableWhen: row =>
        getRequestRespondDisableReason(row, loggedInUserId, can) !== undefined,
      disableReason: row =>
        getRequestRespondDisableReason(row, loggedInUserId, can),
    },
    {
      id: EButtonActionType.DEALLOCATE,
      tooltip: 'Deallocate Asset',
      permission: [APP_PERMISSION.ASSET.DEALLOCATE],
      disableWhen: row => getDeallocateDisableReason(row) !== undefined,
      disableReason: row => getDeallocateDisableReason(row),
    },
    {
      id: EButtonActionType.CHANGE_STATUS,
      tooltip: 'Change Status',
      permission: ASSET_STATUS_CHANGE_CHOICES.map(
        ({ permission }) => permission
      ),
      disableWhen: row => getStatusChangeDisableReason(row, can) !== undefined,
      disableReason: row => getStatusChangeDisableReason(row, can),
    },
    {
      ...COMMON_ROW_ACTIONS.EDIT,
      tooltip: 'Edit Asset',
      permission: [APP_PERMISSION.ASSET.EDIT],
      disableWhen: row => getClosedAssetReason(row) !== undefined,
      disableReason: row => getClosedAssetReason(row),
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
