import { EButtonSeverity, EDialogSize, IDialogConfig } from '@shared/types';
import {
  APPROVE_CONFIRMATION_DIALOG_CONFIG,
  REJECT_CONFIRMATION_DIALOG_CONFIG,
  UNSAVED_CHANGES_DIALOG_CONFIG,
} from '@shared/config';
import { ICONS } from '@shared/constants';
import { CAREER_TEST_MESSAGES } from '../../constants/career-test.constants';

/** "Apply for this job?": HR gets the profile as it is now. */
export const CAREER_APPLY_DIALOG_CONFIG: Partial<IDialogConfig> = {
  ...APPROVE_CONFIRMATION_DIALOG_CONFIG,
  labels: undefined,
  header: 'Apply for this job?',
  message:
    'HR gets your profile as it is now. You can follow every update in My applications.',
  icon: ICONS.ACTIONS.SEND,
  size: EDialogSize.SMALL,
  acceptButtonProps: {
    ...APPROVE_CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
    label: 'Yes, Apply',
    icon: ICONS.ACTIONS.SEND,
  },
  rejectButtonProps: {
    label: 'Not Now',
    icon: ICONS.ACTIONS.TIMES,
    severity: EButtonSeverity.SECONDARY,
  },
};

/** "Withdraw this application?" on the candidate's applications page. */
export const CAREER_WITHDRAW_DIALOG_CONFIG: Partial<IDialogConfig> = {
  ...REJECT_CONFIRMATION_DIALOG_CONFIG,
  labels: undefined,
  header: 'Withdraw this application?',
  message:
    'HR stops reviewing it. You can apply again later while the job is still open.',
  icon: ICONS.COMMON.UNDO,
  size: EDialogSize.SMALL,
  acceptButtonProps: {
    ...REJECT_CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
    label: 'Yes, Withdraw',
    icon: ICONS.COMMON.UNDO,
  },
  rejectButtonProps: {
    label: 'Keep It',
    icon: ICONS.COMMON.ARROW_LEFT,
    severity: EButtonSeverity.SECONDARY,
  },
};

/** Leaving a test that is still running: the timer keeps going. */
export const CAREER_TEST_LEAVE_DIALOG_CONFIG: Partial<IDialogConfig> = {
  ...UNSAVED_CHANGES_DIALOG_CONFIG,
  header: 'Leave the test?',
  message: CAREER_TEST_MESSAGES.LEAVE_CONFIRM,
  rejectButtonProps: {
    ...UNSAVED_CHANGES_DIALOG_CONFIG.rejectButtonProps,
    label: 'Back to Test',
  },
};
