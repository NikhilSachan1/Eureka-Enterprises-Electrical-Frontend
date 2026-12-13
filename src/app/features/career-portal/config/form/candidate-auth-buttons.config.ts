import { COMMON_FORM_ACTIONS } from '@shared/config';
import { EButtonSeverity, EButtonSize, IButtonConfig } from '@shared/types';

/** The full-width submit button of a careers auth page. */
export const careerSubmitButton = (label: string): Partial<IButtonConfig> => ({
  ...COMMON_FORM_ACTIONS.SUBMIT,
  label,
  size: EButtonSize.LARGE,
  fluid: true,
});

/** A small text-link button (footer links, "Forgot password?", "Resend code"). */
export const careerLinkButton = (label: string): Partial<IButtonConfig> => ({
  label,
  link: true,
  size: EButtonSize.SMALL,
  severity: EButtonSeverity.PRIMARY,
});
