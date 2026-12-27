import { AbstractControl } from '@angular/forms';
import { IOptionDropdown } from '@shared/types';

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
