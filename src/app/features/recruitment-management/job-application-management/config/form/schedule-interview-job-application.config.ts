import { Validators } from '@angular/forms';
import { CONFIGURATION_KEYS, MODULE_NAMES } from '@shared/constants';
import {
  EDataType,
  EHourFormat,
  IFormConfig,
  IFormInputFieldsConfig,
} from '@shared/types';
import {
  JOB_APPLICATION_INTERVIEW_DEFAULTS,
  JOB_APPLICATION_INTERVIEW_LIMITS,
  JOB_APPLICATION_INTERVIEW_MESSAGES,
  JOB_APPLICATION_INTERVIEW_MODE_OPTIONS,
  JOB_APPLICATION_INTERVIEW_ROUND_OPTIONS,
} from '../../constants/job-application-interview.constants';
import { IJobApplicationScheduleInterviewFormDto } from '../../types/job-application-interview.dto';

const LIMITS = JOB_APPLICATION_INTERVIEW_LIMITS;
const { HINT } = JOB_APPLICATION_INTERVIEW_MESSAGES;

/** Schedule a round, or reschedule one (then the round stays and a reason is asked). */
export const buildScheduleInterviewJobApplicationFormConfig = (
  isReschedule: boolean
): IFormConfig<IJobApplicationScheduleInterviewFormDto> => {
  const fields: IFormInputFieldsConfig<IJobApplicationScheduleInterviewFormDto> =
    {
      roundType: {
        fieldType: EDataType.SELECT,
        id: 'jobApplicationInterviewRound',
        fieldName: 'roundType',
        label: 'Round',
        defaultValue: JOB_APPLICATION_INTERVIEW_DEFAULTS.ROUND_TYPE,
        selectConfig: {
          optionsDropdown: JOB_APPLICATION_INTERVIEW_ROUND_OPTIONS,
        },
        validators: [Validators.required],
      },
      scheduledAt: {
        fieldType: EDataType.DATE,
        id: 'jobApplicationInterviewAt',
        fieldName: 'scheduledAt',
        label: 'Date & Time',
        dateConfig: {
          showTime: true,
          hourFormat: EHourFormat.Twelve,
          minDate: new Date(),
        },
        validators: [Validators.required],
      },
      durationMinutes: {
        fieldType: EDataType.NUMBER,
        id: 'jobApplicationInterviewDuration',
        fieldName: 'durationMinutes',
        label: 'Length (minutes)',
        defaultValue: JOB_APPLICATION_INTERVIEW_DEFAULTS.DURATION_MINUTES,
        numberConfig: {
          minimumBoundaryValue: LIMITS.MIN_DURATION_MINUTES,
          maximumBoundaryValue: LIMITS.MAX_DURATION_MINUTES,
        },
        validators: [
          Validators.required,
          Validators.min(LIMITS.MIN_DURATION_MINUTES),
          Validators.max(LIMITS.MAX_DURATION_MINUTES),
        ],
      },
      mode: {
        fieldType: EDataType.SELECT,
        id: 'jobApplicationInterviewMode',
        fieldName: 'mode',
        label: 'Mode',
        defaultValue: JOB_APPLICATION_INTERVIEW_DEFAULTS.MODE,
        selectConfig: {
          optionsDropdown: JOB_APPLICATION_INTERVIEW_MODE_OPTIONS,
        },
        validators: [Validators.required],
      },
      location: {
        fieldType: EDataType.TEXT_AREA,
        id: 'jobApplicationInterviewLocation',
        fieldName: 'location',
        label: 'Address',
        validators: [Validators.maxLength(LIMITS.LOCATION_MAX_LENGTH)],
      },
      meetingLink: {
        fieldType: EDataType.TEXT,
        id: 'jobApplicationInterviewLink',
        fieldName: 'meetingLink',
        label: 'Meeting Link',
        placeholder: 'https://',
        validators: [Validators.maxLength(LIMITS.LINK_MAX_LENGTH)],
      },
      isExternalInterviewer: {
        fieldType: EDataType.CHECKBOX,
        id: 'jobApplicationInterviewExternal',
        fieldName: 'isExternalInterviewer',
        defaultValue: false,
        checkboxConfig: {
          options: [
            {
              label: 'Interviewer is not an employee',
              value: 'isExternalInterviewer',
            },
          ],
          binary: true,
        },
      },
      interviewerUserId: {
        fieldType: EDataType.SELECT,
        id: 'jobApplicationInterviewer',
        fieldName: 'interviewerUserId',
        label: 'Interviewer',
        selectConfig: {
          haveFilter: true,
          dynamicDropdown: {
            moduleName: MODULE_NAMES.EMPLOYEE,
            dropdownName: CONFIGURATION_KEYS.EMPLOYEE.EMPLOYEE_LIST,
            employeeStatusFilter: ['ACTIVE'],
          },
        },
      },
      interviewerName: {
        fieldType: EDataType.TEXT,
        id: 'jobApplicationInterviewerName',
        fieldName: 'interviewerName',
        label: 'Interviewer Name',
        hint: HINT.EXTERNAL,
        validators: [Validators.maxLength(LIMITS.NAME_MAX_LENGTH)],
      },
      candidateNote: {
        fieldType: EDataType.TEXT_AREA,
        id: 'jobApplicationInterviewNote',
        fieldName: 'candidateNote',
        label: 'Note for the Candidate',
        hint: JOB_APPLICATION_INTERVIEW_MESSAGES.CANDIDATE_SEES,
        validators: [Validators.maxLength(LIMITS.NOTE_MAX_LENGTH)],
      },
      reason: {
        fieldType: EDataType.TEXT_AREA,
        id: 'jobApplicationInterviewReason',
        fieldName: 'reason',
        label: 'Reason for Rescheduling',
        hint: HINT.RESCHEDULE_REASON,
        validators: isReschedule
          ? [Validators.required, Validators.maxLength(LIMITS.NOTE_MAX_LENGTH)]
          : [Validators.maxLength(LIMITS.NOTE_MAX_LENGTH)],
      },
    };
  return { fields };
};
