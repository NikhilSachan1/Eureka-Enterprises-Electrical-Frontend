import { AbstractControl } from '@angular/forms';
import { IOptionDropdown } from '@shared/types';

const PRESET_NOT_AVAILABLE_MESSAGE =
  'This document cannot be used here any more. Close this and refresh the list.';

/**
 * Picks a preset value in a select once its options have loaded (the project workspace bills
 * open a form on a PO, JMC or invoice). Skipped when the option is not offered or is disabled,
 * so the dropdown still says why it cannot be picked.
 */
export function selectPresetOption(
  control: AbstractControl | null | undefined,
  options: readonly IOptionDropdown[],
  presetValue: string | null | undefined
): boolean {
  if (!control || !presetValue) {
    return false;
  }

  const match = options.find(option => option.value === presetValue);
  if (!match || match.disabled) {
    return false;
  }

  control.setValue(presetValue);
  control.markAsDirty();
  return true;
}

/**
 * The form was opened on a document its own list does not allow: says why, as the field itself is
 * not shown. Undefined when the document can be used.
 */
export function presetBlockedMessage(
  options: readonly IOptionDropdown[],
  presetValue: string | null | undefined
): string | undefined {
  const match = options.find(option => option.value === presetValue);
  if (match && !match.disabled) {
    return undefined;
  }
  return match?.disabledReason ?? PRESET_NOT_AVAILABLE_MESSAGE;
}

/**
 * Picks a document just added from the dropdown's "Add …" footer. When the list does not allow it
 * yet (e.g. its approval is pending), returns the message that says why.
 */
export function pickCreatedOption(
  control: AbstractControl | null | undefined,
  options: readonly IOptionDropdown[],
  createdValue: string
): string | undefined {
  selectPresetOption(control, options, createdValue);
  const reason = presetBlockedMessage(options, createdValue);
  return reason && `Saved, but it cannot be picked here yet: ${reason}`;
}
