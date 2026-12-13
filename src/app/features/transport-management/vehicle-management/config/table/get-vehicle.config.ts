import { COMMON_BULK_ACTIONS, COMMON_ROW_ACTIONS } from '@shared/config';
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
import { IVehicleGetResponseDto } from '../../types/vehicle.dto';
import {
  IVehicleHandoverOutcomeConfig,
  IVehicleHolderSummary,
  IVehicleRequestResponseChoiceConfig,
} from '../../types/vehicle.interface';
import { ICONS } from '@shared/constants';
import { APP_PERMISSION } from '@core/constants/app-permission.constant';

export const VEHICLE_TABLE_CONFIG: Partial<IDataTableConfig> = {
  emptyMessage: 'No vehicle record found.',
};

export const VEHICLE_TABLE_HEADER_CONFIG: Partial<IDataTableHeaderConfig>[] = [
  {
    field: 'vehicleNumber',
    header: 'Vehicle Number',
    bodyTemplate: EDataType.TEXT_WITH_SUBTITLE,
    subtitle: { field: 'vehicleName' },
    icon: ICONS.COMMON.CAR,
    showImage: true,
    dummyImageField: 'vehicleName',
    primaryFieldHighlight: true,
  },
  {
    field: 'petroCardName',
    header: 'Petro Card',
    bodyTemplate: EDataType.TEXT_WITH_SUBTITLE,
    subtitle: { field: 'petroCardNumber' },
    showImage: true,
    icon: ICONS.COMMON.CREDIT_CARD,
    dummyImageField: 'petroCardName',
    primaryFieldHighlight: true,
    showSort: false,
  },
  {
    field: 'status',
    header: 'Vehicle Status',
    bodyTemplate: EDataType.STATUS,
    serverSideFilterAndSortConfig: {
      filterField: 'status',
    },
    showSort: false,
  },
  {
    // Holder, waiting request and last handover in one cell (was "Assigned To" + "Handover Status").
    field: 'vehicleAssigneeName',
    header: 'Assigned To',
    customTemplateKey: 'holderSummary',
    serverSideFilterAndSortConfig: {
      filterField: 'vehicleAssignee',
    },
    showSort: false,
  },
  {
    field: 'vehicleDocuments',
    header: 'Attachments',
    bodyTemplate: EDataType.ATTACHMENTS,
    showSort: false,
  },
  {
    field: 'insuranceStatus',
    header: 'Insurance Status',
    bodyTemplate: EDataType.STATUS,
    serverSideFilterAndSortConfig: {
      filterField: 'insuranceStatus',
    },
    showSort: false,
  },
  {
    field: 'pucStatus',
    header: 'PUC Status',
    bodyTemplate: EDataType.STATUS,
    serverSideFilterAndSortConfig: {
      filterField: 'pucStatus',
    },
    showSort: false,
  },
  {
    field: 'serviceStatus',
    header: 'Service Status',
    bodyTemplate: EDataType.STATUS,
    serverSideFilterAndSortConfig: {
      filterField: 'serviceStatus',
    },
    showSort: false,
  },
  {
    field: 'serviceInfo',
    header: 'Service Info',
    customTemplateKey: 'serviceInfo',
    showSort: false,
  },
];

type VehicleTableRow = IVehicleGetResponseDto['records'][number];

/** Checks a permission of the logged-in user. The table config is plain data, so the component passes this in. */
export type VehiclePermissionChecker = (permission: string) => boolean;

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
const VEHICLE_HANDOVER_OUTCOMES: Partial<
  Record<ETableActionTypeValue, IVehicleHandoverOutcomeConfig>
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
 * Status text for the vehicle list. An AVAILABLE vehicle whose last event is an accepted return to
 * office reads "At Office" (purple tag). Any other AVAILABLE vehicle (new, deallocated) stays
 * "Available". The backend status stays AVAILABLE either way.
 */
export function getVehicleStatusLabel(
  row: VehicleTableRow,
  configuredLabel: string
): string {
  const returnedToOffice =
    row.status === 'AVAILABLE' &&
    row.latestEvent?.eventType === ETableActionTypeValue.RETURN_ACCEPTED;
  return returnedToOffice ? 'At Office' : configuredLabel;
}

/** Who holds the vehicle, what request is waiting, and how the last one ended, for the one holder cell. */
export function buildVehicleHolderSummary(
  row: VehicleTableRow
): IVehicleHolderSummary {
  const holderName = toFullName(row.assignedToUser);
  const event = row.latestEvent;
  const names = {
    from: toFullName(event?.fromUserUser),
    to: toFullName(event?.toUserUser),
    createdBy: toFullName(event?.createdByUser),
  };

  let pending: IVehicleHolderSummary['pending'] = null;
  if (event?.eventType === ETableActionTypeValue.HANDOVER_INITIATED) {
    pending = {
      kind: 'handover',
      text: names.to ? `Handover to ${names.to}` : 'Handover pending',
    };
  } else if (event?.eventType === ETableActionTypeValue.RETURN_INITIATED) {
    pending = { kind: 'return', text: 'Return to office' };
  }

  const outcome = event
    ? VEHICLE_HANDOVER_OUTCOMES[event.eventType as ETableActionTypeValue]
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

function isHandoverPending(row: VehicleTableRow): boolean {
  return (
    row.latestEvent?.eventType === ETableActionTypeValue.HANDOVER_INITIATED
  );
}

/** The holder asked to return the vehicle to the office and nobody has answered yet. */
export function isVehicleReturnPending(row: VehicleTableRow): boolean {
  return row.latestEvent?.eventType === ETableActionTypeValue.RETURN_INITIATED;
}

/** Only one request at a time: a pending handover or return blocks every other change of holder. */
function hasPendingRequest(row: VehicleTableRow): boolean {
  return isHandoverPending(row) || isVehicleReturnPending(row);
}

function getHandoverInitiateDisableReason(
  row: VehicleTableRow,
  loggedInUserId: string | null | undefined
): string | undefined {
  if (hasPendingRequest(row)) {
    return 'Request is already initiated.';
  }
  if (row.status === 'ASSIGNED') {
    if (!loggedInUserId || row.assignedTo !== loggedInUserId) {
      return 'Only the assigned user can initiate handover for this vehicle.';
    }
  }
  return undefined;
}

function getReturnToOfficeDisableReason(
  row: VehicleTableRow,
  loggedInUserId: string | null | undefined
): string | undefined {
  if (hasPendingRequest(row)) {
    return 'Request is already initiated.';
  }
  if (row.status !== 'ASSIGNED') {
    return 'Only an assigned vehicle can be returned to the office.';
  }
  if (!loggedInUserId || row.assignedTo !== loggedInUserId) {
    return 'Only the assigned user can return this vehicle to the office.';
  }
  return undefined;
}

/**
 * Accept and reject are the same buttons for both requests:
 * - Handover: only the target user, with the handover permission.
 * - Return to office: office staff with the return permission, but not the person returning it.
 */
function getRequestResponseDisableReason(
  row: VehicleTableRow,
  loggedInUserId: string | null | undefined,
  can: VehiclePermissionChecker,
  permissions: { handover: string; return: string }
): string | undefined {
  if (isVehicleReturnPending(row)) {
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
  row: VehicleTableRow,
  loggedInUserId: string | null | undefined,
  can: VehiclePermissionChecker
): string | undefined {
  if (!hasPendingRequest(row)) {
    const eventType = row.latestEvent?.eventType;
    return eventType && TERMINAL_REQUEST_EVENT_TYPES.has(eventType)
      ? 'This request has already been completed.'
      : 'No handover or return request is pending.';
  }
  const permission = isVehicleReturnPending(row)
    ? APP_PERMISSION.VEHICLE.RETURN_CANCELLED
    : APP_PERMISSION.VEHICLE.HANDOVER_CANCELLED;
  if (
    !can(permission) ||
    !loggedInUserId ||
    row.latestEvent?.fromUser !== loggedInUserId
  ) {
    return 'You are not authorized to cancel this request. Only the user who initiated the request can cancel.';
  }
  return undefined;
}

function getDeallocateDisableReason(row: VehicleTableRow): string | undefined {
  if (row.status !== 'ASSIGNED') {
    return 'Vehicle is not allocated.';
  }
  if (isVehicleReturnPending(row)) {
    return 'A return to office is pending. Accept, reject or cancel it first.';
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

/** The option a dropdown starts on: the first one the user may pick. */
export function getFirstOpenVehicleOptionValue(
  options: IOptionDropdown[]
): EButtonActionType | null {
  return (
    (options.find(option => !option.disabled)?.value as EButtonActionType) ??
    null
  );
}

/** Anyone who may accept, reject or cancel a handover or a return sees "Respond to Request". */
const VEHICLE_REQUEST_RESPONSE_PERMISSIONS = [
  APP_PERMISSION.VEHICLE.HANDOVER_ACCEPTED,
  APP_PERMISSION.VEHICLE.HANDOVER_REJECTED,
  APP_PERMISSION.VEHICLE.HANDOVER_CANCELLED,
  APP_PERMISSION.VEHICLE.RETURN_ACCEPTED,
  APP_PERMISSION.VEHICLE.RETURN_REJECTED,
  APP_PERMISSION.VEHICLE.RETURN_CANCELLED,
] as const;

/** The answers "Respond to Request" offers; texts differ for a handover and a return to office. */
export const VEHICLE_REQUEST_RESPONSE_CHOICES: IVehicleRequestResponseChoiceConfig[] =
  [
    {
      action: EButtonActionType.HANDOVER_ACCEPTED,
      handoverLabel: 'Accept handover',
      returnLabel: 'Accept return',
      handoverHint: 'You take responsibility for this vehicle.',
      returnHint:
        'Confirm the vehicle is back at the office. It becomes available again.',
      icon: ICONS.ACTIONS.CHECK_CIRCLE,
      severity: EButtonSeverity.SUCCESS,
    },
    {
      action: EButtonActionType.HANDOVER_REJECTED,
      handoverLabel: 'Reject handover',
      returnLabel: 'Reject return',
      handoverHint: 'The vehicle stays with the current holder.',
      returnHint: 'The vehicle stays with the current holder.',
      icon: ICONS.ACTIONS.TIMES,
      severity: EButtonSeverity.DANGER,
    },
    {
      action: EButtonActionType.HANDOVER_CANCELLED,
      handoverLabel: 'Cancel handover',
      returnLabel: 'Cancel return',
      handoverHint:
        'Withdraw your handover. The vehicle stays with the current holder.',
      returnHint: 'Withdraw your return request. The vehicle stays with you.',
      icon: ICONS.ACTIONS.BAN,
      severity: EButtonSeverity.WARNING,
    },
  ];

/** Accept, reject and cancel for the vehicle's pending request, each blocked one with its reason. */
export function buildVehicleRequestResponseOptions(
  row: VehicleTableRow,
  loggedInUserId: string | null | undefined,
  can: VehiclePermissionChecker
): IOptionDropdown[] {
  const forReturn = isVehicleReturnPending(row);
  const reasons: Partial<Record<EButtonActionType, string | undefined>> = {
    [EButtonActionType.HANDOVER_ACCEPTED]: getRequestResponseDisableReason(
      row,
      loggedInUserId,
      can,
      {
        handover: APP_PERMISSION.VEHICLE.HANDOVER_ACCEPTED,
        return: APP_PERMISSION.VEHICLE.RETURN_ACCEPTED,
      }
    ),
    [EButtonActionType.HANDOVER_REJECTED]: getRequestResponseDisableReason(
      row,
      loggedInUserId,
      can,
      {
        handover: APP_PERMISSION.VEHICLE.HANDOVER_REJECTED,
        return: APP_PERMISSION.VEHICLE.RETURN_REJECTED,
      }
    ),
    [EButtonActionType.HANDOVER_CANCELLED]: getRequestCancelDisableReason(
      row,
      loggedInUserId,
      can
    ),
  };
  return VEHICLE_REQUEST_RESPONSE_CHOICES.map(choice =>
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
  row: VehicleTableRow,
  loggedInUserId: string | null | undefined,
  can: VehiclePermissionChecker
): string | undefined {
  if (!hasPendingRequest(row)) {
    // Says whether nothing is pending or the last request already finished.
    return getRequestCancelDisableReason(row, loggedInUserId, can);
  }
  const options = buildVehicleRequestResponseOptions(row, loggedInUserId, can);
  if (options.some(option => !option.disabled)) {
    return undefined;
  }
  const reasons = new Set(options.map(option => option.disabledReason));
  return reasons.size === 1
    ? options[0].disabledReason
    : 'Only the receiver can accept or reject this request, and only the person who started it can cancel it.';
}

export function buildVehicleTableRowActionsConfig(
  loggedInUserId: string | undefined | null,
  can: VehiclePermissionChecker
): Partial<ITableActionConfig<IVehicleGetResponseDto['records'][number]>>[] {
  return [
    {
      ...COMMON_ROW_ACTIONS.VIEW,
      tooltip: 'View Vehicle Details',
      permission: [APP_PERMISSION.VEHICLE.VIEW_DETAIL],
    },
    {
      id: EButtonActionType.EVENT_HISTORY,
      tooltip: 'View Event History',
      permission: [APP_PERMISSION.VEHICLE.EVENT_HISTORY],
    },
    {
      id: EButtonActionType.SERVICE_INFO,
      tooltip: 'View Service History',
      permission: [APP_PERMISSION.VEHICLE.SERVICE_HISTORY],
    },
    {
      id: EButtonActionType.FUEL_REPORT,
      icon: ICONS.FUEL.MENU,
      tooltip: 'View Fuel Report',
      permission: [APP_PERMISSION.FUEL_EXPENSE.TABLE_VIEW],
    },
    {
      id: EButtonActionType.HANDOVER_INITIATE,
      tooltip: 'Handover Vehicle',
      permission: [APP_PERMISSION.VEHICLE.HANDOVER_INITIATE],
      disableWhen: row =>
        getHandoverInitiateDisableReason(row, loggedInUserId) !== undefined,
      disableReason: row =>
        getHandoverInitiateDisableReason(row, loggedInUserId),
    },
    {
      id: EButtonActionType.RETURN_TO_OFFICE,
      tooltip: 'Return to Office',
      permission: [APP_PERMISSION.VEHICLE.RETURN_INITIATE],
      disableWhen: row =>
        getReturnToOfficeDisableReason(row, loggedInUserId) !== undefined,
      disableReason: row => getReturnToOfficeDisableReason(row, loggedInUserId),
    },
    {
      id: EButtonActionType.HANDOVER_RESPOND,
      tooltip: 'Respond to Request',
      permission: [...VEHICLE_REQUEST_RESPONSE_PERMISSIONS],
      disableWhen: row =>
        getRequestRespondDisableReason(row, loggedInUserId, can) !== undefined,
      disableReason: row =>
        getRequestRespondDisableReason(row, loggedInUserId, can),
    },
    {
      id: EButtonActionType.DEALLOCATE,
      tooltip: 'Deallocate Vehicle',
      permission: [APP_PERMISSION.VEHICLE.DEALLOCATE],
      disableWhen: row => getDeallocateDisableReason(row) !== undefined,
      disableReason: row => getDeallocateDisableReason(row),
    },
    {
      ...COMMON_ROW_ACTIONS.EDIT,
      tooltip: 'Edit Vehicle',
      permission: [APP_PERMISSION.VEHICLE.EDIT],
    },
    {
      ...COMMON_ROW_ACTIONS.DELETE,
      tooltip: 'Delete Vehicle',
      permission: [APP_PERMISSION.VEHICLE.DELETE],
      disableWhen: row => row.status === 'ASSIGNED',
      disableReason: row =>
        row.status === 'ASSIGNED'
          ? 'First deallocate the vehicle from the assignee before deleting.'
          : undefined,
    },
    // Link and unlink are two sides of one switch: only the one that applies to the vehicle is shown.
    {
      id: EButtonActionType.LINK,
      tooltip: 'Link Petro Card',
      permission: [APP_PERMISSION.VEHICLE.LINK_PETRO_CARD],
      hideWhen: row => !!row.associatedCard,
    },
    {
      id: EButtonActionType.UNLINK,
      tooltip: 'Unlink Petro Card',
      permission: [APP_PERMISSION.VEHICLE.UNLINK_PETRO_CARD],
      hideWhen: row => !row.associatedCard,
    },
  ];
}

export const VEHICLE_TABLE_BULK_ACTIONS_CONFIG: Partial<
  ITableActionConfig<IVehicleGetResponseDto['records'][number]>
>[] = [
  {
    ...COMMON_BULK_ACTIONS.DELETE,
    tooltip: 'Delete Selected Vehicle',
    permission: [APP_PERMISSION.VEHICLE.DELETE],
    disableWhen: row => row.status === 'ASSIGNED',
    disableReason: row =>
      row.status === 'ASSIGNED'
        ? 'First deallocate the vehicle from the assignee before deleting.'
        : undefined,
  },
];

export function createVehicleTableEnhancedConfig(
  loggedInUserId: string | undefined | null,
  can: VehiclePermissionChecker
): IEnhancedTableConfig<IVehicleGetResponseDto['records'][number]> {
  return {
    tableConfig: VEHICLE_TABLE_CONFIG,
    headers: VEHICLE_TABLE_HEADER_CONFIG,
    rowActions: buildVehicleTableRowActionsConfig(loggedInUserId, can),
    bulkActions: VEHICLE_TABLE_BULK_ACTIONS_CONFIG,
  };
}
