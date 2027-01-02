import { COMMON_FORM_ACTIONS } from '@shared/config';
import {
  EButtonActionType,
  EButtonSeverity,
  EDropdownCreatePresentation,
  IDropdownCreateSpec,
  IFormButtonConfig,
} from '@shared/types';

/** Cancel / save of an add form opened in a drawer, which has no dialog buttons. */
export function buildAddDocDrawerButtons(
  documentLabel: string
): IFormButtonConfig {
  return {
    cancel: {
      id: EButtonActionType.CANCEL,
      label: 'Cancel',
      severity: EButtonSeverity.DANGER,
      tooltip: `Close without adding the ${documentLabel}`,
    },
    submit: {
      ...COMMON_FORM_ACTIONS.SUBMIT,
      label: `Add ${documentLabel}`,
      tooltip: `Add the ${documentLabel} and pick it in the form`,
    },
  };
}

/** "Add …" footer of a document dropdown: a drawer over the form being filled. */
export function buildAddDocCreateSpec(
  documentLabel: string,
  spec: Pick<
    IDropdownCreateSpec,
    'component' | 'permission' | 'componentInputs' | 'subtitle'
  >
): IDropdownCreateSpec {
  return {
    presentation: EDropdownCreatePresentation.DRAWER,
    actionLabel: `Add ${documentLabel}`,
    header: `Add ${documentLabel}`,
    subtitle: `The ${documentLabel} is saved first, then picked in this form`,
    ...spec,
  };
}
