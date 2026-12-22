import { Validators } from '@angular/forms';
import { EDataType, IFormConfig } from '@shared/types';
import { EMPLOYEE_REJOIN_TEXT } from '../../constants';
import { IEmployeeRejoinForm } from '../../types/employee.interface';

/**
 * One field: the day they join again, today at the latest. The API checks it is after their
 * last working day.
 */
export const buildRejoinEmployeeFormConfig =
  (): IFormConfig<IEmployeeRejoinForm> => ({
    fields: {
      dateOfJoining: {
        fieldType: EDataType.DATE,
        id: 'rejoinDateOfJoining',
        fieldName: 'dateOfJoining',
        label: EMPLOYEE_REJOIN_TEXT.DATE_LABEL,
        hint: EMPLOYEE_REJOIN_TEXT.DATE_HINT,
        dateConfig: {
          maxDate: new Date(),
        },
        validators: [Validators.required],
      },
    },
  });
