import type * as z from 'zod';
import type { DropdownOptionAddRequestSchema } from '@shared/schemas/dropdown-option.schema';
import type { IOptionDropdown } from '../form/input-fields-config.interface';
import { EDropdownOptionKind } from './dropdown-option.types';

/** The dialog's one field; the kind and state come from the dropdown that opened it. */
export type IDropdownOptionAddFormDto = Pick<
  z.input<typeof DropdownOptionAddRequestSchema>,
  'label'
>;

export interface IDropdownOptionAddRequestDto {
  kind: EDropdownOptionKind;
  label: string;
  /** City only: the state key the city belongs to. */
  state?: string;
}

export interface IDropdownOptionAddResponseDto {
  message: string;
  kind: EDropdownOptionKind;
  label: string;
  value: string;
  /** False when the option was already in the list. */
  isNew: boolean;
}

/** Inputs the create component receives from the dropdown that opened it. */
export interface IDropdownCreateContext {
  /** Value of the dependent dropdown's parent field (e.g. the selected state). */
  parentValue?: unknown;
  /** Selects the added option (shaped like the field's options) in the field that opened the dialog. */
  onCreated: (option: IOptionDropdown) => void;
}

export interface IDropdownOptionKindCopy {
  header: string;
  /** Lower-case name of one item, for messages: "bank", "unit". */
  itemName: string;
  fieldLabel: string;
  placeholderHint: string;
  /** City: shown when no state is chosen. */
  parentMissingMessage?: string;
}
