import { EButtonSeverity, EDialogSize, IDialogConfig } from '@shared/types';
import {
  APPROVE_CONFIRMATION_DIALOG_CONFIG,
  DELETE_CONFIRMATION_DIALOG_CONFIG,
  REJECT_CONFIRMATION_DIALOG_CONFIG,
} from '@shared/config';
import { ICONS } from '@shared/constants';

const keepButton = {
  label: 'Cancel',
  icon: ICONS.ACTIONS.TIMES,
  severity: EButtonSeverity.SECONDARY,
};

/** "Hide this policy?" */
export const COMPANY_POLICY_HIDE_DIALOG_CONFIG = (
  title: string
): Partial<IDialogConfig> => ({
  ...REJECT_CONFIRMATION_DIALOG_CONFIG,
  labels: undefined,
  header: 'Hide this policy?',
  message: `"${title}" will no longer be shown to employees or candidates, and new letters will not print it. You can show it again any time.`,
  icon: ICONS.ACTIONS.BAN,
  size: EDialogSize.SMALL,
  acceptButtonProps: {
    ...REJECT_CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
    label: 'Yes, Hide',
    icon: ICONS.ACTIONS.BAN,
  },
  rejectButtonProps: keepButton,
});

/** "Show this policy again?" */
export const COMPANY_POLICY_SHOW_DIALOG_CONFIG = (
  title: string
): Partial<IDialogConfig> => ({
  ...APPROVE_CONFIRMATION_DIALOG_CONFIG,
  labels: undefined,
  header: 'Show this policy?',
  message: `"${title}" will be shown to employees and candidates, and printed in new letters.`,
  icon: ICONS.ACTIONS.EYE,
  size: EDialogSize.SMALL,
  acceptButtonProps: {
    ...APPROVE_CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
    label: 'Yes, Show',
    icon: ICONS.ACTIONS.EYE,
  },
  rejectButtonProps: keepButton,
});

/** "Delete this policy?" */
export const COMPANY_POLICY_DELETE_DIALOG_CONFIG = (
  title: string
): Partial<IDialogConfig> => ({
  ...DELETE_CONFIRMATION_DIALOG_CONFIG,
  labels: undefined,
  header: 'Delete this policy?',
  message: `"${title}" and its history will be removed. Letters already sent keep the text they had. To keep it for later, hide it instead.`,
  size: EDialogSize.SMALL,
  acceptButtonProps: {
    ...DELETE_CONFIRMATION_DIALOG_CONFIG.acceptButtonProps,
    label: 'Yes, Delete',
  },
  rejectButtonProps: keepButton,
});
