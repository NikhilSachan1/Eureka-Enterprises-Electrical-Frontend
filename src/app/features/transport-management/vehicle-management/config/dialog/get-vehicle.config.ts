import { EButtonActionType, IDialogActionConfig } from '@shared/types';
import { ICONS } from '@shared/constants';
import { IVehicleGetResponseDto } from '../../types/vehicle.dto';
import { isVehicleReturnPending } from '../table/get-vehicle.config';
import { DELETE_CONFIRMATION_DIALOG_CONFIG } from '@shared/config';
import { DeleteVehicleComponent } from '../../components/delete-vehicle/delete-vehicle.component';
import { ActionVehicleComponent } from '../../components/action-vehicle/action-vehicle.component';
import { GroupActionVehicleComponent } from '../../components/group-action-vehicle/group-action-vehicle.component';
import { LinkPetroCardComponent } from '@features/transport-management/petro-card-management/components/link-petro-card/link-petro-card.component';

export const VEHICLE_ACTION_CONFIG_MAP: Record<string, IDialogActionConfig> = {
  [EButtonActionType.DELETE]: {
    dialogConfig: DELETE_CONFIRMATION_DIALOG_CONFIG,
    dynamicComponent: DeleteVehicleComponent,
  },
  [EButtonActionType.HAND_OVER]: {
    dynamicComponent: GroupActionVehicleComponent,
    dialogConfig: {
      header: 'Hand over vehicle',
      message:
        'Pick who gets the vehicle and fill in the details. Options you cannot take show the reason.',
      icon: ICONS.ACTIONS.SEND,
    },
  },
  [EButtonActionType.TAKE_BACK]: {
    dynamicComponent: GroupActionVehicleComponent,
    dialogConfig: {
      header: 'Take back vehicle',
      message:
        'Pick how the vehicle is coming back. Options you cannot take show the reason.',
      icon: ICONS.COMMON.UNDO,
    },
  },
  [EButtonActionType.HANDOVER_RESPOND]: {
    dynamicComponent: ActionVehicleComponent,
    dialogConfig: {
      header: 'Respond to handover',
      message:
        'Choose how to respond to this handover. Options you cannot take show the reason.',
    },
  },
  [EButtonActionType.UNDER_MAINTENANCE]: {
    dynamicComponent: ActionVehicleComponent,
    dialogConfig: {
      header: 'Mark under maintenance',
      message:
        'Set this vehicle to under maintenance? It should not be assigned until cleared.',
    },
  },
  [EButtonActionType.RETIRED]: {
    dynamicComponent: ActionVehicleComponent,
    dialogConfig: {
      header: 'Retire vehicle',
      message:
        'Mark this vehicle as retired? This usually means it is permanently out of service.',
    },
  },
  [EButtonActionType.LINK]: {
    dynamicComponent: LinkPetroCardComponent,
    dialogConfig: {
      header: 'Link petro card',
      message:
        'Link this petro card to the selected vehicle? Confirm the pairing below.',
    },
  },
  [EButtonActionType.UNLINK]: {
    dynamicComponent: LinkPetroCardComponent,
    dialogConfig: {
      header: 'Unlink petro card',
      message: 'Remove the link between this petro card and this vehicle?',
    },
  },
};

/** "Respond to Request" is shared with handover; these texts are used when the pending request is a return. */
const VEHICLE_RETURN_ACTION_CONFIG_MAP: Partial<
  Record<EButtonActionType, IDialogActionConfig>
> = {
  [EButtonActionType.HANDOVER_RESPOND]: {
    dynamicComponent: ActionVehicleComponent,
    dialogConfig: {
      header: 'Respond to return',
      message:
        'Choose how to respond to this return to office. Options you cannot take show the reason.',
      icon: ICONS.SITE.BUILDING,
    },
  },
};

export function getVehicleActionDialogConfig(
  actionType: EButtonActionType,
  row: IVehicleGetResponseDto['records'][number] | undefined
): IDialogActionConfig {
  const returnConfig = VEHICLE_RETURN_ACTION_CONFIG_MAP[actionType];
  if (returnConfig && row && isVehicleReturnPending(row)) {
    return returnConfig;
  }
  return VEHICLE_ACTION_CONFIG_MAP[actionType];
}
