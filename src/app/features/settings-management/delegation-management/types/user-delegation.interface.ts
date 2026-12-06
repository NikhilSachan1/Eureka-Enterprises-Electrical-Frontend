import { IInputFieldsConfig } from '@shared/types';

import { IUserDelegationGetBaseResponseDto } from './user-delegation.dto';

export interface IUserDelegation
  extends Pick<
    IUserDelegationGetBaseResponseDto,
    'id' | 'managerName' | 'memberName'
  > {
  grantedByName: string;
  managerEmployeeId: string;
  memberEmployeeId: string;
  moduleLabel: string;
  createdAt: Date | null;
  originalRawData: IUserDelegationGetBaseResponseDto;
}

/** The part of an employee dropdown field the managed-users helpers change. */
export interface IManagedUserDropdownField {
  selectConfig?: IInputFieldsConfig['selectConfig'];
  multiSelectConfig?: IInputFieldsConfig['multiSelectConfig'];
}
