import { IDialogActionConfig } from '@shared/types';
import {
  APPROVE_CONFIRMATION_DIALOG_CONFIG,
  CANCEL_CONFIRMATION_DIALOG_CONFIG,
  CONFIRMATION_DIALOG_CONFIG,
  REJECT_CONFIRMATION_DIALOG_CONFIG,
} from '@shared/config';
import { ICONS } from '@shared/constants';
import { ScheduleInterviewJobApplicationComponent } from '../../components/schedule-interview-job-application/schedule-interview-job-application.component';
import { InterviewActionJobApplicationComponent } from '../../components/interview-action-job-application/interview-action-job-application.component';
import { EJobApplicationInterviewAction } from '../../types/job-application.enum';

/** Schedule, reschedule, cancel, feedback and result for an interview round. */
export const JOB_APPLICATION_INTERVIEW_ACTION_CONFIG_MAP: Record<
  EJobApplicationInterviewAction,
  IDialogActionConfig
> = {
  [EJobApplicationInterviewAction.SCHEDULE]: {
    dialogConfig: {
      ...CONFIRMATION_DIALOG_CONFIG,
      header: 'Schedule an interview?',
      message: 'Set the round up. The candidate sees it on My applications.',
      acceptButtonProps: {
        ...CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Schedule',
        icon: ICONS.COMMON.CALENDAR_PLUS,
      },
    },
    dynamicComponent: ScheduleInterviewJobApplicationComponent,
  },
  [EJobApplicationInterviewAction.RESCHEDULE]: {
    dialogConfig: {
      ...CONFIRMATION_DIALOG_CONFIG,
      header: 'Reschedule this interview?',
      message:
        'Change the time or details. The candidate sees the new details and your reason.',
      acceptButtonProps: {
        ...CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Reschedule',
        icon: ICONS.COMMON.CALENDAR_CLOCK,
      },
    },
    dynamicComponent: ScheduleInterviewJobApplicationComponent,
  },
  [EJobApplicationInterviewAction.CANCEL]: {
    dialogConfig: {
      ...CANCEL_CONFIRMATION_DIALOG_CONFIG,
      header: 'Cancel this interview?',
      message: 'The candidate sees that it was cancelled, with your reason.',
      acceptButtonProps: {
        ...CANCEL_CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Cancel Interview',
      },
    },
    dynamicComponent: InterviewActionJobApplicationComponent,
  },
  [EJobApplicationInterviewAction.FEEDBACK]: {
    dialogConfig: {
      ...CONFIRMATION_DIALOG_CONFIG,
      header: 'Interview feedback',
      message:
        'Rate the candidate and add comments. Only HR sees this; saving it marks the interview as held.',
      acceptButtonProps: {
        ...CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Save Feedback',
        icon: ICONS.ACTIONS.EDIT,
      },
    },
    dynamicComponent: InterviewActionJobApplicationComponent,
  },
  [EJobApplicationInterviewAction.PASS]: {
    dialogConfig: {
      ...APPROVE_CONFIRMATION_DIALOG_CONFIG,
      header: 'Pass this round?',
      message: 'The candidate sees that they cleared this round.',
      acceptButtonProps: {
        ...APPROVE_CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Mark Passed',
      },
    },
    dynamicComponent: InterviewActionJobApplicationComponent,
  },
  [EJobApplicationInterviewAction.FAIL]: {
    dialogConfig: {
      ...REJECT_CONFIRMATION_DIALOG_CONFIG,
      header: 'Fail this round?',
      message:
        'The candidate sees that they did not clear this round. Reject the application separately if needed.',
      acceptButtonProps: {
        ...REJECT_CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Mark Failed',
      },
    },
    dynamicComponent: InterviewActionJobApplicationComponent,
  },
  [EJobApplicationInterviewAction.CHANGE_RESULT]: {
    dialogConfig: {
      ...CONFIRMATION_DIALOG_CONFIG,
      header: 'Change the result of this round?',
      message:
        'Pick the correct result. The candidate sees the new result and your reason.',
      acceptButtonProps: {
        ...CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Change Result',
        icon: ICONS.ACTIONS.EDIT,
      },
    },
    dynamicComponent: InterviewActionJobApplicationComponent,
  },
  [EJobApplicationInterviewAction.HOLD]: {
    dialogConfig: {
      ...CONFIRMATION_DIALOG_CONFIG,
      header: 'Put this round on hold?',
      message:
        'The candidate sees it is on hold. You can pass or fail it later.',
      acceptButtonProps: {
        ...CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
        label: 'Put On Hold',
        icon: ICONS.COMMON.CLOCK,
      },
    },
    dynamicComponent: InterviewActionJobApplicationComponent,
  },
};
