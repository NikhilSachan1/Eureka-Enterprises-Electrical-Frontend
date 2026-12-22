import { transformDateFormat } from '@shared/utility';
import { IEmployeeRejoinRequestDto } from '../types/employee.dto';
import { IEmployeeRejoinForm } from '../types/employee.interface';

export const toRejoinRequest = (
  form: IEmployeeRejoinForm
): IEmployeeRejoinRequestDto => ({
  dateOfJoining: form.dateOfJoining
    ? transformDateFormat(form.dateOfJoining)
    : '',
});
