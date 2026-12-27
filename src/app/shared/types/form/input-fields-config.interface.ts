import type { Type } from '@angular/core';
import { ValidatorFn } from '@angular/forms';
import type { Observable } from 'rxjs';
import {
  EAutocomplete,
  ECalendarView,
  ECheckBoxAndRadioAlign,
  ECurrencyDisplay,
  EDataType,
  EDateIconDisplay,
  EDateSelectionMode,
  EDatePeriodPreset,
  EFieldSize,
  EFileMode,
  EFloatLabelVariant,
  EHourFormat,
  EInputNumberMode,
  EMultiSelectDisplayType,
  ESpinnerMode,
  ETextCase,
  EUpAndDownButtonLayout,
} from '@shared/types';
import { EEditorToolbarOption } from '@shared/types/editor/editor.enum';
import type { ILineItemsTableConfig } from '../line-items-table/line-items-table.interface';
import { EDropdownCreatePresentation } from '../dropdown-option/dropdown-option.types';

export interface IInputFieldsConfig {
  fieldType: EDataType;
  id: string;
  autocomplete?: EAutocomplete;
  readonlyInput?: boolean;
  disabledInput?: boolean;
  /** Resolved against createForm `context` into `disabledInput`. */
  disabledWhen?: (context?: Record<string, unknown>) => boolean;
  /** Resolved against createForm `context` into `readonlyInput`. */
  readonlyWhen?: (context?: Record<string, unknown>) => boolean;
  showStandardLabel?: boolean;
  haveFullWidth: boolean;
  fieldSize: EFieldSize;
  fieldName: string;
  floatLabelVariant: EFloatLabelVariant;
  label: string;
  /** Optional helper line below the control (e.g. which fields a search applies to). */
  hint?: string;
  placeholder?: string;
  defaultValue?: unknown;
  numberConfig?: Partial<IInputNumberFieldConfig>;
  selectConfig?: Partial<ISelectFieldConfig>;
  autocompleteConfig?: Partial<IAutocompleteFieldConfig>;
  multiSelectConfig?: Partial<IMultiSelectFieldConfig>;
  dateConfig?: Partial<IDateFieldConfig>;
  passwordConfig?: Partial<IPasswordFieldConfig>;
  checkboxConfig?: Partial<ICheckboxFieldConfig>;
  radioConfig?: Partial<IRadioFieldConfig>;
  fileConfig?: Partial<IFileFieldConfig>;
  textAreaConfig?: Partial<ITextAreaFieldConfig>;
  editorConfig?: Partial<IEditorFieldConfig>;
  textConfig?: Partial<ITextFieldConfig>;
  individualNumberConfig?: Partial<IIndividualNumberFieldConfig>;
  lineItemsConfig?: ILineItemsTableConfig<Record<string, unknown>>;
  /** Line-items grid only: CSS track size, e.g. `5.5rem` or `minmax(12rem, 2fr)`. */
  columnWidth?: string;
  validators?: ValidatorFn[];
  conditionalValidators?: IConditionalValidator[];
  /**
   * Select / multi-select footer that opens `component` in a drawer (or a dialog, see
   * `presentation`). Pass the add form from the field config that enables this.
   */
  allowCreate?: IDropdownCreateSpec;
}

export interface IDropdownCreateSpec {
  component: Type<unknown>;
  permission?: string;
  actionLabel?: string;
  header?: string;
  subtitle?: string;
  /** Default DRAWER. DIALOG opens over the current form, so it also works inside a drawer. */
  presentation?: EDropdownCreatePresentation;
  /**
   * DIALOG: inputs for `component` besides the `context` the field adds.
   * DRAWER: added to the drawer's DRAWER_DATA, next to `fromDropdown: true`.
   */
  componentInputs?: Record<string, unknown>;
  /**
   * The create needs the dependent dropdown's parent value (a city needs its state): the footer
   * stays disabled with this reason until the parent field has a value.
   */
  parentRequiredReason?: string;
}

export interface IInputNumberFieldConfig {
  mode: EInputNumberMode;
  minimumBoundaryValue: number;
  maximumBoundaryValue: number;
  minimumFractionDigits: number;
  maximumFractionDigits: number;
  allowNumberFormatting: boolean;
  locale: string;
  currencyDisplay: ECurrencyDisplay;
  currency: string;
  prefix: string;
  suffix: string;
  showUpAndDownButtons: boolean;
  upAndDownButtonLayout: EUpAndDownButtonLayout;
  spinnerMode: ESpinnerMode;
  step: number;
  minimumInputLength?: number;
  maximumInputLength?: number;
}

export interface ISelectFieldConfig {
  optionsDropdown?: IOptionDropdown[];
  optionLabel: string;
  optionValue?: string;
  showCheckmark: boolean;
  haveFilter: boolean;
  filterBy: string;
  showClearButton: boolean;
  isEditable: boolean;
  virtualScroll: boolean;
  virtualScrollItemSize: number;
  loading?: boolean;
  optionDisabled?: string;
  /** Shown in the panel when options are empty (after parent is selected for dependent dropdowns). */
  emptyMessage?: string;
  dynamicDropdown?: {
    moduleName: string;
    dropdownName: string;
    filterByRole?: string[]; // Filter employees by roles (e.g., ['TECHNICIAN', 'ADMIN'])
    /** Employee-list only: include only these statuses (case-insensitive). */
    employeeStatusFilter?: string[];
    /** Employee-list only: how archived employees are presented. Default: `disabled`. */
    archivedHandling?: 'disabled' | 'enabled' | 'hidden';
    /**
     * When `false`, the logged-in user is removed from options (`value` must match user id).
     * Default / omitted: no removal.
     */
    includeLoggedInUser?: boolean;
  };
  dependentDropdown?: {
    /** The field name this dropdown depends on (e.g., 'state') */
    dependsOnField: string;
    /** Optional: parent field label for empty-state hint (e.g. "State"). Falls back from `dependsOnField` if omitted. */
    dependsOnFieldLabel?: string;
    /**
     * AppConfigurationService method for options when the parent changes (e.g. `getCitiesByState`).
     * Omit when options are supplied only via `optionsDropdown` (e.g. API): empty parent shows
     * "Please select … first" in the panel like City depends on State.
     */
    optionsProviderMethod?: string;
    /** Whether to reset this field when parent field changes (default: true) */
    resetOnParentChange?: boolean;
  };
  filterOptions?: {
    include?: string[];
    exclude?: string[];
  };
}

export interface IAutocompleteFieldConfig {
  optionsDropdown?: IOptionDropdown[];
  optionLabel: string;
  optionValue?: string;
  filterBy: string;
  showClearButton: boolean;
  forceSelection?: boolean;
  multiple?: boolean;
  addOnBlur?: boolean;
  addOnTab?: boolean;
  separator?: string;
  dynamicDropdown?: {
    moduleName: string;
    dropdownName: string;
    filterByRole?: string[];
    employeeStatusFilter?: string[];
    archivedHandling?: 'disabled' | 'enabled' | 'hidden';
    includeLoggedInUser?: boolean;
  };
  dependentDropdown?: {
    dependsOnField: string;
    dependsOnFieldLabel?: string;
    optionsProviderMethod?: string;
    resetOnParentChange?: boolean;
  };
  filterOptions?: {
    include?: string[];
    exclude?: string[];
  };
  onSearch?: (query: string) => Observable<IOptionDropdown[]>;
  remoteSearchDebounceMs?: number;
}

export interface IMultiSelectFieldConfig {
  optionsDropdown?: IOptionDropdown[];
  optionLabel: string;
  optionValue?: string;
  maxSelectedLabels?: number;
  selectedItemsLabel?: string;
  haveFilter: boolean;
  filterBy: string;
  loading?: boolean;
  showToggleAll: boolean;
  display: string | EMultiSelectDisplayType;
  showClearButton: boolean;
  optionDisabled?: string;
  emptyMessage?: string;
  virtualScroll?: boolean;
  virtualScrollItemSize?: number;
  dynamicDropdown?: {
    moduleName: string;
    dropdownName: string;
    filterByRole?: string[]; // Filter employees by roles (e.g., ['TECHNICIAN', 'ADMIN'])
    employeeStatusFilter?: string[];
    archivedHandling?: 'disabled' | 'enabled' | 'hidden';
    includeLoggedInUser?: boolean;
  };
  /**
   * Dependent dropdown configuration - options depend on another field's value
   * Example: City dropdown depends on State selection
   */
  dependentDropdown?: {
    /** The field name this dropdown depends on (e.g., 'state') */
    dependsOnField: string;
    /** Optional: parent field label for empty-state hint (e.g. "State"). Falls back from `dependsOnField` if omitted. */
    dependsOnFieldLabel?: string;
    /**
     * AppConfigurationService method for options when the parent changes (e.g. `getCitiesByState`).
     * Omit when options are supplied only via `optionsDropdown` (e.g. API): empty parent shows
     * "Please select … first" in the panel like City depends on State.
     */
    optionsProviderMethod?: string;
    /** Whether to reset this field when parent field changes (default: true) */
    resetOnParentChange?: boolean;
  };
  filterOptions?: {
    include?: string[];
    exclude?: string[];
  };
}

export interface IDateFieldConfig {
  dateFormat: string;
  showCalendarIcon: boolean;
  iconDisplay: EDateIconDisplay;
  timeOnly: boolean;
  minDate: Date;
  maxDate: Date;
  showButtonBar: boolean;
  selectionMode: EDateSelectionMode;
  showTime: boolean;
  hourFormat: EHourFormat;
  numberOfMonths: number;
  calendarView: ECalendarView;
  touchUI: boolean;
  loading?: boolean;
  /**
   * Range only: when the user picks only the start date, set the end date to the same day
   * (a one-day range). Useful for list/search filters. Omit or `false` when start and end
   * must be chosen separately (e.g. multi-day leave).
   */
  rangeAutoCompleteEndWithStart?: boolean;
  /** Days that cannot be picked (e.g. holidays in the leave date picker). */
  disabledDates?: Date[];
  /**
   * Range only: adds Dates / Month / Year tabs and one-click presets to the calendar,
   * so a whole month or year is picked with one click (used by list filters).
   */
  periodPicker?: boolean;
}

/** A Dates / Month / Year tab of the period picker. */
export interface IDatePeriodViewOption {
  value: ECalendarView;
  label: string;
  hint: string;
}

/** A one-click range button of the period picker. */
export interface IDatePeriodPresetOption {
  value: EDatePeriodPreset;
  label: string;
}

export interface IPasswordFieldConfig {
  feedback: boolean;
  promptLabel: string;
  weakLabel: string;
  mediumLabel: string;
  strongLabel: string;
  toggleMask: boolean;
  strongRegex: string;
  mediumRegex: string;
}

export interface ICheckboxFieldConfig {
  options: IOptionDropdown[];
  binary: boolean;
  indeterminate: boolean;
  align: ECheckBoxAndRadioAlign;
  bordered?: boolean;
}

export interface IRadioFieldConfig {
  options: IOptionDropdown[];
  align: ECheckBoxAndRadioAlign;
}

export interface IFileFieldConfig {
  customUpload: boolean;
  multiple: boolean;
  accept: string;
  maxFileSize: number;
  multipleFiles: boolean;
  mode: EFileMode;
  acceptFileTypes: string[];
  automaticUpload: boolean;
  chooseLabel: string;
  cancelLabel: string;
  showUploadButton: boolean;
  showCancelButton: boolean;
  fileLimit: number;
  /** Minimum number of files (inclusive). Omit or 0 for no minimum. */
  minFileLimit?: number;
}

export interface ITextAreaFieldConfig {
  rows: number;
  cols: number;
  autoResize: boolean;
}

export interface IEditorToolbarFilter {
  include?: EEditorToolbarOption[];
  exclude?: EEditorToolbarOption[];
}

export interface IEditorFieldConfig {
  height?: string;
  toolbarFilter?: IEditorToolbarFilter;
}

export interface ITextFieldConfig {
  textCase: ETextCase;
  minimumInputLength?: number;
  maximumInputLength?: number;
  /**
   * Global regex: each match is removed while typing (`String#replace`).
   * Example: `/\\D/g` keeps digits only. Presets: `TEXT_INPUT_ACCEPT_STRIP`.
   * Extra characters: `allowChars(preset, '-+')` in `@shared/constants`.
   */
  regex?: RegExp;
}

export interface IOptionDropdown<T = unknown> {
  label: string;
  value: string;
  /** Secondary line in rich dropdowns (e.g. employee id, vehicle brand & model). */
  subtitle?: string;
  /** Leading initial in a small avatar (e.g. employee / vehicle). */
  initial?: string;
  /** PrimeIcons class(es), e.g. `pi pi-check` (status / category dropdowns). */
  icon?: string;
  disabled?: boolean;
  /** Human-readable reason shown beneath the option in the dropdown (eligible or not). */
  disabledReason?: string;
  data?: T;
}

export interface IIndividualNumberFieldConfig {
  length: number;
  integerOnly: boolean;
  separators?: IInputSeparator[];
}

export interface IInputSeparator {
  position: number;
  content: string;
}

export interface InputEventLike {
  target: {
    value: unknown;
  };
}

export interface CheckboxEventLike {
  checked: unknown;
}

export interface IConditionalValidator {
  dependsOn?: string;
  validators: ValidatorFn[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  shouldApply: (value: any, context?: Record<string, unknown>) => boolean;
  resetOnFalse?: boolean;
  dependsOnStep?: string | number;
}
