import { Validators } from '@angular/forms';
import { COMMON_FORM_ACTIONS } from '@shared/config';
import { ICONS } from '@shared/constants';
import { EDataType, IFormConfig, IOptionDropdown } from '@shared/types';
import {
  RESIGNATION_LIMITS,
  RESIGNATION_REASON_OPTIONS,
  RESIGNATION_TEXT,
  SHORT_NOTICE_OPTIONS,
} from '../../constants/resignation.constants';
import {
  EResignationReasonAction,
  EResignationTermsAction,
} from '../../types/resignation.enum';
import {
  IRecordResignationForm,
  IResignationReasonForm,
  IResignationTermsForm,
  ISubmitResignationForm,
  ITerminateEmployeeForm,
} from '../../types/resignation.interface';
import { addDays } from '../../utils/resignation.util';

const noteLength = Validators.maxLength(RESIGNATION_LIMITS.NOTE_MAX_LENGTH);
const { EXIT } = RESIGNATION_TEXT;

/** HR enters a resignation given on paper, by email or in person. */
export const buildRecordResignationFormConfig = (
  employees: IOptionDropdown[]
): IFormConfig<IRecordResignationForm> => {
  const today = new Date();
  const earliest = addDays(today, -RESIGNATION_LIMITS.MAX_DAYS_BACK);
  return {
    fields: {
      userId: {
        fieldType: EDataType.SELECT,
        id: 'recordResignationEmployee',
        fieldName: 'userId',
        label: EXIT.EMPLOYEE,
        selectConfig: {
          optionsDropdown: employees,
          haveFilter: true,
          emptyMessage: EXIT.NO_EMPLOYEE,
        },
        validators: [Validators.required],
      },
      reason: {
        fieldType: EDataType.SELECT,
        id: 'recordResignationReason',
        fieldName: 'reason',
        label: EXIT.REASON,
        selectConfig: { optionsDropdown: RESIGNATION_REASON_OPTIONS },
        validators: [Validators.required],
      },
      submittedOn: {
        fieldType: EDataType.DATE,
        id: 'recordResignationSubmittedOn',
        fieldName: 'submittedOn',
        label: EXIT.SUBMITTED_ON,
        hint: EXIT.SUBMITTED_HINT,
        dateConfig: { minDate: earliest, maxDate: today },
        validators: [Validators.required],
      },
      requestedLastDate: {
        fieldType: EDataType.DATE,
        id: 'recordResignationLastDate',
        fieldName: 'requestedLastDate',
        label: EXIT.ASKED_DAY,
        hint: EXIT.ASKED_HINT,
        dateConfig: {
          minDate: earliest,
          maxDate: addDays(today, RESIGNATION_LIMITS.MAX_DAYS_AHEAD),
        },
      },
      note: {
        fieldType: EDataType.TEXT_AREA,
        id: 'recordResignationNote',
        fieldName: 'note',
        label: EXIT.NOTE,
        hint: EXIT.NOTE_HINT,
        validators: [Validators.required, noteLength],
      },
    },
  };
};

export const buildTerminateEmployeeFormConfig = (
  employees: IOptionDropdown[]
): IFormConfig<ITerminateEmployeeForm> => {
  const today = new Date();
  return {
    fields: {
      userId: {
        fieldType: EDataType.SELECT,
        id: 'terminationEmployee',
        fieldName: 'userId',
        label: EXIT.EMPLOYEE,
        selectConfig: {
          optionsDropdown: employees,
          haveFilter: true,
          emptyMessage: EXIT.NO_EMPLOYEE,
        },
        validators: [Validators.required],
      },
      lastWorkingDate: {
        fieldType: EDataType.DATE,
        id: 'terminationLastWorkingDate',
        fieldName: 'lastWorkingDate',
        label: EXIT.LAST_DAY,
        dateConfig: {
          minDate: addDays(today, -RESIGNATION_LIMITS.MAX_DAYS_BACK),
          maxDate: addDays(today, RESIGNATION_LIMITS.MAX_DAYS_AHEAD),
        },
        validators: [Validators.required],
      },
      reason: {
        fieldType: EDataType.TEXT_AREA,
        id: 'terminationReason',
        fieldName: 'reason',
        label: EXIT.TERMINATION_REASON,
        hint: RESIGNATION_TEXT.TERMS.NOTE_HINT,
        validators: [Validators.required, noteLength],
      },
    },
  };
};

/**
 * The employee's form. Both days come from the API, so a wrong device clock does no harm.
 * The last day is at most the end of the notice period; only HR can make it later.
 */
export const buildSubmitResignationFormConfig = (
  today: Date,
  noticeEnd: Date
): IFormConfig<ISubmitResignationForm> => ({
  fields: {
    reason: {
      fieldType: EDataType.SELECT,
      id: 'resignationReason',
      fieldName: 'reason',
      label: 'Reason',
      selectConfig: { optionsDropdown: RESIGNATION_REASON_OPTIONS },
      validators: [Validators.required],
    },
    requestedLastDate: {
      fieldType: EDataType.DATE,
      id: 'resignationRequestedLastDate',
      fieldName: 'requestedLastDate',
      label: 'Last Day You Want to Work',
      hint: RESIGNATION_TEXT.MINE.LAST_DAY_HINT,
      dateConfig: { minDate: today, maxDate: noticeEnd },
      validators: [Validators.required],
    },
    note: {
      fieldType: EDataType.TEXT_AREA,
      id: 'resignationNote',
      fieldName: 'note',
      label: 'Message to HR',
      hint: 'Say in a few words why you are leaving.',
      validators: [Validators.required, noteLength],
    },
  },
  buttons: {
    submit: {
      ...COMMON_FORM_ACTIONS.SUBMIT,
      label: 'Submit Resignation',
      icon: ICONS.ACTIONS.SEND,
      tooltip: 'Send your resignation to HR',
    },
  },
});

/** Accept, or change afterwards: the last working day, the notice and what happens to unserved days. */
export const buildTermsResignationFormConfig = (
  action: EResignationTermsAction,
  minDate: Date
): IFormConfig<IResignationTermsForm> => {
  const isChange = action === EResignationTermsAction.CHANGE;
  const { TERMS } = RESIGNATION_TEXT;
  return {
    fields: {
      lastWorkingDate: {
        fieldType: EDataType.DATE,
        id: 'resignationLastWorkingDate',
        fieldName: 'lastWorkingDate',
        label: TERMS.LAST_DAY,
        dateConfig: {
          minDate,
          maxDate: addDays(new Date(), RESIGNATION_LIMITS.MAX_DAYS_AHEAD),
        },
        validators: [Validators.required],
      },
      noticeDays: {
        fieldType: EDataType.NUMBER,
        id: 'resignationNoticeDays',
        fieldName: 'noticeDays',
        label: TERMS.NOTICE_DAYS,
        numberConfig: {
          minimumBoundaryValue: 0,
          maximumBoundaryValue: RESIGNATION_LIMITS.MAX_NOTICE_DAYS,
          maximumFractionDigits: 0,
        },
        validators: [Validators.required],
      },
      shortNoticeAction: {
        fieldType: EDataType.SELECT,
        id: 'resignationShortNoticeAction',
        fieldName: 'shortNoticeAction',
        label: TERMS.SHORT_ACTION,
        selectConfig: { optionsDropdown: SHORT_NOTICE_OPTIONS },
      },
      note: {
        fieldType: EDataType.TEXT_AREA,
        id: 'resignationTermsNote',
        fieldName: 'note',
        label: isChange ? TERMS.CHANGE_REASON : TERMS.MESSAGE,
        hint: TERMS.NOTE_HINT,
        validators: isChange ? [Validators.required, noteLength] : [noteLength],
      },
    },
  };
};

/** Reject, cancel or withdraw; only the employee may leave it empty. */
export const buildReasonResignationFormConfig = (
  action: EResignationReasonAction
): IFormConfig<IResignationReasonForm> => {
  const isWithdraw = action === EResignationReasonAction.WITHDRAW;
  return {
    fields: {
      reason: {
        fieldType: EDataType.TEXT_AREA,
        id: 'resignationCloseReason',
        fieldName: 'reason',
        label: isWithdraw ? 'Message to HR (optional)' : 'Reason',
        hint: isWithdraw ? undefined : RESIGNATION_TEXT.TERMS.NOTE_HINT,
        validators: isWithdraw
          ? [noteLength]
          : [Validators.required, noteLength],
      },
    },
  };
};
