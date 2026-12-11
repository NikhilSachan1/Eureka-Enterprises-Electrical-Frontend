import { IDialogActionConfig } from '@shared/types';
import { CONFIRMATION_DIALOG_CONFIG } from '@shared/config';
import { ICONS } from '@shared/constants';
import { SkipStageJobApplicationComponent } from '../../components/skip-stage-job-application/skip-stage-job-application.component';
import { EJobApplicationSkipStage } from '../../types/job-application.enum';

const skipDialog = (
  header: string,
  message: string,
  label: string
): IDialogActionConfig => ({
  dialogConfig: {
    ...CONFIRMATION_DIALOG_CONFIG,
    header,
    message,
    icon: ICONS.COMMON.FORWARD,
    acceptButtonProps: {
      ...CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
      label,
      icon: ICONS.COMMON.FORWARD,
    },
  },
  dynamicComponent: SkipStageJobApplicationComponent,
});

/** Skip the MCQ test or the interviews, with a reason. */
export const JOB_APPLICATION_SKIP_CONFIG_MAP: Record<
  EJobApplicationSkipStage,
  IDialogActionConfig
> = {
  [EJobApplicationSkipStage.TEST]: skipDialog(
    'Skip the MCQ test?',
    'The candidate goes on without a test. You can schedule an interview, or skip interviews too.',
    'Skip Test'
  ),
  [EJobApplicationSkipStage.INTERVIEW]: skipDialog(
    'Skip the interviews?',
    'The application moves to Interview and the offer can go out without another round.',
    'Skip Interviews'
  ),
};
