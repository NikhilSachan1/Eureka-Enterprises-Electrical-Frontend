import {
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  inject,
  input,
  OnInit,
  output,
  ViewChild,
  AfterViewInit,
  DestroyRef,
  computed,
  signal,
  effect,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  of,
  Subject,
  switchMap,
} from 'rxjs';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  FormsModule,
} from '@angular/forms';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { Select, SelectModule } from 'primeng/select';
import { MultiSelect, MultiSelectModule } from 'primeng/multiselect';
import { DatePicker, DatePickerModule } from 'primeng/datepicker';
import { PasswordModule } from 'primeng/password';
import { CheckboxModule } from 'primeng/checkbox';
import { RadioButtonModule } from 'primeng/radiobutton';
import {
  FileRemoveEvent,
  FileSelectEvent,
  FileUpload,
  FileUploadModule,
} from 'primeng/fileupload';
import { TextareaModule } from 'primeng/textarea';
import { RichTextEditorComponent } from './rich-text-editor/rich-text-editor.component';
import { InputOtpModule } from 'primeng/inputotp';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { ButtonComponent } from '@shared/components/button/button.component';
import {
  AppConfigurationService,
  ConfirmationDialogService,
  DrawerService,
  GalleryService,
  InputFieldConfigService,
} from '@shared/services';
import { PaginatedDropdownService } from '@shared/services/paginated-dropdown.service';
import { AppPermissionService, LoggerService } from '@core/services';
import {
  EButtonActionType,
  EButtonSeverity,
  EButtonVariant,
  ECalendarView,
  ECheckBoxAndRadioAlign,
  EDateIconDisplay,
  EDateSelectionMode,
  EDatePeriodPreset,
  EDataType,
  EDrawerSize,
  EDropdownCreatePresentation,
  EEditorToolbarOption,
  EFileMode,
  EHourFormat,
  EMultiSelectDisplayType,
  EUpAndDownButtonLayout,
  ETextCase,
  IDateFieldConfig,
  IEditorFieldConfig,
  IInputFieldsConfig,
  IDropdownCreateContext,
  IDropdownCreateSpec,
  IMultiSelectFieldConfig,
  ITextFieldConfig,
  IGalleryInputData,
  IButtonConfig,
  IOptionDropdown,
  InputEventLike,
  CheckboxEventLike,
  ILineItemsTableColumn,
  IResolvedLineItemsTableConfig,
} from '@shared/types';
import { APP_CONFIG } from '@core/config';
import { AuthService } from '@features/auth-management/services/auth.service';
import {
  CONFIGURATION_KEYS,
  DATE_PERIOD_PRESET_OPTIONS,
  DATE_PERIOD_VIEW_OPTIONS,
  DROPDOWN_DISABLED_PLACEHOLDER_ROW_VALUE,
  ICONS,
  invalidCharsPatternFromStrip,
  MODULE_NAMES,
} from '@shared/constants';
import {
  buildAddDropdownOptionDialogConfig,
  COMMON_ROW_ACTIONS,
  DEFAULT_BUTTON_CONFIG,
  DEFAULT_MULTI_SELECT_MAX_VISIBLE_LABELS,
} from '@shared/config';
import {
  arrayToString,
  clampDateRange,
  filterOptionsByIncludeExclude,
  getDatePeriodPresetRange,
  getDatePeriodRange,
  formatFileSize,
  stringToArray,
  toLowerCase,
  toSentenceCase,
  toTitleCase,
  toUpperCase,
} from '@shared/utility';
import { ImageModule } from 'primeng/image';
import { TooltipModule } from 'primeng/tooltip';
import { NgClass } from '@angular/common';

/** Phones get the centred touch calendar; larger screens get the popup anchored to the field. */
const TOUCH_DATEPICKER_QUERY =
  typeof window !== 'undefined'
    ? window.matchMedia('(max-width: 768px)')
    : null;

@Component({
  selector: 'app-input-field',
  imports: [
    ReactiveFormsModule,
    FormsModule,
    NgClass,
    FloatLabelModule,
    InputTextModule,
    InputNumberModule,
    SelectModule,
    MultiSelectModule,
    DatePickerModule,
    PasswordModule,
    CheckboxModule,
    RadioButtonModule,
    FileUploadModule,
    TextareaModule,
    RichTextEditorComponent,
    InputOtpModule,
    AutoCompleteModule,
    ButtonComponent,
    forwardRef(() => InputFieldComponent),
    ImageModule,
    TooltipModule,
  ],
  templateUrl: './input-field.component.html',
  styleUrl: './input-field.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputFieldComponent implements OnInit, AfterViewInit {
  protected useTouchDatePicker(touchUI: boolean | undefined): boolean {
    return !!touchUI && !!TOUCH_DATEPICKER_QUERY?.matches;
  }

  private readonly galleryService = inject(GalleryService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly appConfigurationService = inject(AppConfigurationService);
  private readonly paginatedDropdownService = inject(PaginatedDropdownService);
  private readonly paginatedDropdownSessionId = crypto.randomUUID();
  private readonly paginatedFilter$ = new Subject<string>();
  private readonly paginatedAutocomplete$ = new Subject<string>();
  private paginatedScrollCleanup?: () => void;
  private paginatedFilterReady = false;
  private readonly drawerService = inject(DrawerService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly appPermissionService = inject(AppPermissionService);
  private readonly logger = inject(LoggerService);
  private readonly authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  protected readonly inputFieldConfigService = inject(InputFieldConfigService);

  /** Bumps when line-item rows change so the LINE_ITEMS template re-renders under OnPush. */
  private readonly lineItemsRevision = signal(0);

  ALL_DATA_TYPES = EDataType;
  ALL_UP_AND_DOWN_BUTTON_LAYOUTS = EUpAndDownButtonLayout;
  ALL_MULTI_SELECT_DISPLAY_TYPES = EMultiSelectDisplayType;
  ALL_DATE_ICON_DISPLAY_TYPES = EDateIconDisplay;
  ALL_DATE_SELECTION_MODES = EDateSelectionMode;
  ALL_HOUR_FORMATS = EHourFormat;
  ALL_CALENDAR_VIEWS = ECalendarView;
  DATE_PERIOD_VIEWS = DATE_PERIOD_VIEW_OPTIONS;
  DATE_PERIOD_PRESETS = DATE_PERIOD_PRESET_OPTIONS;
  /** Period picker tab (Dates / Month / Year); back to Dates whenever the panel closes. */
  protected readonly datePeriodView = signal<ECalendarView>(ECalendarView.Date);
  ALL_CHECKBOX_AND_RADIO_ALIGN = ECheckBoxAndRadioAlign;
  ALL_FILE_MODES = EFileMode;
  ALL_DROPDOWN_CONFIG = APP_CONFIG.DROPDOWN_CONFIG;
  ALL_MEDIA_ICONS = ICONS;
  ALL_BUTTON_ACTION_TYPES = EButtonActionType;
  ALL_BUTTON_VARIANTS = EButtonVariant;
  ALL_TEXT_CASES = ETextCase;

  /** Employee / vehicle style rows use {@link IOptionDropdown.subtitle}. */
  optionsHaveRichMetadata(options: IOptionDropdown[] | undefined): boolean {
    return (options ?? []).some(
      o => typeof o.subtitle === 'string' && o.subtitle.length > 0
    );
  }

  isRichDropdownOption(option: IOptionDropdown | null | undefined): boolean {
    return (
      !!option &&
      typeof option.subtitle === 'string' &&
      option.subtitle.length > 0
    );
  }

  getDropdownOptionLabel(
    option: IOptionDropdown,
    optionLabelKey: string | undefined
  ): string {
    const key = (optionLabelKey ?? 'label') as keyof IOptionDropdown;
    const raw = option[key];
    return typeof raw === 'string' ? raw : String(raw ?? '');
  }

  resolveMultiSelectOptionLabel(
    option: unknown,
    options: IOptionDropdown[],
    optionLabelKey: string | undefined,
    optionValueKey: string | undefined
  ): string {
    if (option && typeof option === 'object') {
      return this.getDropdownOptionLabel(
        option as IOptionDropdown,
        optionLabelKey
      );
    }

    const valueKey = (optionValueKey ?? 'value') as keyof IOptionDropdown;
    const match = options.find(
      item => item[valueKey] === option || item.label === option
    );

    return match
      ? this.getDropdownOptionLabel(match, optionLabelKey)
      : String(option ?? '');
  }

  getMultiSelectMaxVisibleLabels(
    multiSelectConfig: Partial<IMultiSelectFieldConfig> | undefined
  ): number {
    return (
      multiSelectConfig?.maxSelectedLabels ??
      DEFAULT_MULTI_SELECT_MAX_VISIBLE_LABELS
    );
  }

  getMultiSelectVisibleOptions(
    selectedOptions: unknown[] | null | undefined,
    multiSelectConfig: Partial<IMultiSelectFieldConfig> | undefined
  ): unknown[] {
    const maxVisible = this.getMultiSelectMaxVisibleLabels(multiSelectConfig);
    return (selectedOptions ?? []).slice(0, maxVisible);
  }

  getMultiSelectOverflowCount(
    selectedCount: number,
    visibleCount = DEFAULT_MULTI_SELECT_MAX_VISIBLE_LABELS
  ): number {
    return Math.max(0, selectedCount - visibleCount);
  }

  effectiveDropdownFilterBy(
    dropdownConfig: Partial<{ filterBy?: string }> | undefined,
    options: IOptionDropdown[] | undefined
  ): string {
    if (this.optionsHaveRichMetadata(options)) {
      return 'label,subtitle,initial';
    }
    return dropdownConfig?.filterBy ?? 'label';
  }

  optionsHaveIconMetadata(options: IOptionDropdown[] | undefined): boolean {
    return (options ?? []).some(o => !!o.icon);
  }

  effectiveDropdownVirtualScrollItemSize(
    dropdownConfig: Partial<{ virtualScrollItemSize?: number }> | undefined,
    options: IOptionDropdown[] | undefined
  ): number {
    const base =
      dropdownConfig?.virtualScrollItemSize ??
      this.ALL_DROPDOWN_CONFIG.VIRTUAL_SCROLL_ITEM_SIZE;
    if (this.optionsHaveRichMetadata(options)) {
      return Math.max(base, 56);
    }
    if (this.optionsHaveIconMetadata(options)) {
      return Math.max(base, 44);
    }
    return base;
  }

  hasDropdownOptionIcon(option: IOptionDropdown | null | undefined): boolean {
    return !!option?.icon;
  }

  totalUploadedSize = 0;

  @ViewChild('fileUploadRef') fileUploadRef?: FileUpload;
  @ViewChild('selectRef') private selectRef?: Select;
  @ViewChild('multiSelectRef') private multiSelectRef?: MultiSelect;

  /** When provided = form mode (reactive form). When not provided = standalone mode (use fieldValue + onFieldChange). */
  formGroup = input<FormGroup | undefined>(undefined);
  inputFieldConfig = input.required<IInputFieldsConfig>();
  /** For standalone mode: external value binding */
  fieldValue = input<unknown>(undefined);
  /** For standalone mode: show invalid state */
  isFieldInvalidInput = input<boolean>(false);

  /** For standalone mode: optional error message to show when invalid */
  standaloneErrorMessage = input<string | undefined>(undefined);

  /** Optional: bind to a value that changes when form is submitted (e.g. submitted()) so per-field errors update after markAllAsTouched(). */
  externalValidationTrigger = input<unknown>(undefined);

  onFieldChange = output<unknown>();

  /** True when used with a form (formGroup provided). */
  isFormMode = computed(() => !!this.formGroup());

  /** In form mode: synced from control; in standalone: from fieldValue/defaultValue */
  formControlValue = signal<unknown>(undefined);
  effectiveValue = computed(() =>
    this.isFormMode()
      ? this.formControlValue()
      : (this.fieldValue() ?? this.inputFieldConfig().defaultValue)
  );

  /** Bump this when control validation/touched state changes so template updates (OnPush). */
  private validationTrigger = signal(0);

  /** Invalid state: from form control when form mode, else from isFieldInvalidInput */
  isFieldInvalidDisplay = computed(() => {
    this.validationTrigger(); // re-run when control value/status changes
    this.externalValidationTrigger(); // re-run when parent e.g. submits (markAllAsTouched)
    return this.isFormMode()
      ? this.checkIsFieldInvalid(this.inputFieldConfig().fieldName)
      : this.isFieldInvalidInput();
  });

  /** Config with resolved dropdown options (dynamic/dependent) for SELECT/MULTI_SELECT */
  resolvedInputFieldConfig = computed(() => {
    const config = this.inputFieldConfig();
    this.dependentDropdownParentValue(); // ensure recomputation when parent control changes
    if (this.isPaginatedReferenceDropdown()) {
      this.paginatedDropdownService.watch(this.paginatedDropdownSessionId);
    }
    const opts = this.getDropdownOptions();
    const isDynamicLoading = this.isDynamicDropdownLoading();
    const paginatedView = this.isPaginatedReferenceDropdown()
      ? this.paginatedDropdownService.watch(this.paginatedDropdownSessionId)
      : undefined;
    const displayOptions =
      opts.length > 0 ? opts : [this.getEmptyDropdownPlaceholderOption()];
    if (config.fieldType === EDataType.SELECT && config.selectConfig) {
      const isDynamicSelect = !!config.selectConfig.dynamicDropdown;
      return {
        ...config,
        selectConfig: {
          ...config.selectConfig,
          loading: isDynamicSelect
            ? (paginatedView?.initialLoading ?? isDynamicLoading)
            : (config.selectConfig.loading ?? false),
          optionsDropdown: displayOptions,
        },
      };
    }
    if (
      config.fieldType === EDataType.MULTI_SELECT &&
      config.multiSelectConfig
    ) {
      const isDynamicMultiSelect = !!config.multiSelectConfig.dynamicDropdown;
      return {
        ...config,
        multiSelectConfig: {
          ...config.multiSelectConfig,
          loading: isDynamicMultiSelect
            ? (paginatedView?.initialLoading ?? isDynamicLoading)
            : (config.multiSelectConfig.loading ?? false),
          optionsDropdown: displayOptions,
        },
      };
    }
    return config;
  });

  resolvedLineItemsConfig = computed(() => {
    const config = this.inputFieldConfig();
    if (config.fieldType !== EDataType.LINE_ITEMS || !config.lineItemsConfig) {
      return null;
    }

    return this.inputFieldConfigService.resolveLineItemsTableConfig(
      config.lineItemsConfig
    );
  });

  protected readonly lineItemsGridTemplate = computed(() => {
    const tableConfig = this.resolvedLineItemsConfig();
    if (!tableConfig) {
      return null;
    }
    const tracks = tableConfig.columns
      .map(column => column.columnWidth ?? 'minmax(0, 1fr)')
      .join(' ');
    return `2rem ${tracks} auto`;
  });

  lineItemsFormArray = computed(() => {
    this.lineItemsRevision();
    const fg = this.formGroup();
    const { fieldName } = this.inputFieldConfig();

    if (!fg || !fieldName) {
      return null;
    }

    return fg.get(fieldName) as FormArray<FormGroup> | null;
  });

  /** Filtered suggestions for autocomplete (filtered by user query) */
  autocompleteSuggestions = signal<IOptionDropdown[]>([]);

  private readonly autocompleteSearchQuery$ = new Subject<string>();
  private autocompleteRemoteSearchInitialized = false;

  /** Tracks parent field value for dependent SELECT/MULTI_SELECT so empty-state label updates (not a signal on the form control). */
  private dependentDropdownParentValue = signal<unknown>(undefined);

  /** `optionsProviderMethod` bound to AppConfigurationService (e.g. getCitiesByState). */
  private readonly dependentOptionsProvider = signal<
    ((parentValue: string) => IOptionDropdown[]) | null
  >(null);

  /**
   * Dependent dropdown options (e.g. cities of the selected state). Computed, so they follow the
   * provider's signals too: a state prefilled before the location list loads, or a city just added
   * from the dropdown, shows without the parent field changing.
   */
  private readonly dependentDropdownOptions = computed<IOptionDropdown[]>(
    () => {
      const provider = this.dependentOptionsProvider();
      const parentValue = this.dependentDropdownParentValue();
      if (!provider || this.isDependentParentValueEmpty(parentValue)) {
        return [];
      }
      return provider(parentValue as string);
    }
  );

  constructor() {
    effect(() => {
      const dropdown = this.paginatedDropdownQuery();
      const value = this.effectiveValue();
      if (!dropdown) {
        return;
      }
      // A paginated list only holds the pages loaded so far, so a `filterOptions.include` list
      // (e.g. the workspace narrowing contractors to the chosen project's) could match nothing.
      // Pin those ids like selected values: they are fetched by id and always present.
      const pinnedIds = [
        ...new Set([
          ...selectedDropdownIds(value),
          ...this.includedOptionIds(),
        ]),
      ];
      untracked(() => {
        this.paginatedDropdownService.sync(
          this.paginatedDropdownSessionId,
          dropdown,
          pinnedIds
        );
      });
    });

    // Standalone mode: sync file upload when fieldValue (effectiveValue) changes for ATTACHMENTS
    effect(() => {
      if (this.isFormMode()) {
        return;
      }
      const config = this.inputFieldConfig();
      const value = this.effectiveValue();
      if (config.fieldType !== EDataType.ATTACHMENTS) {
        return;
      }
      if (Array.isArray(value) && value.length === 0) {
        setTimeout(() => {
          this.fileUploadRef?.clear();
          this.totalUploadedSize = 0;
        }, 0);
      } else if (this.shouldUpdateFileUpload(value)) {
        setTimeout(() => this.updateFileUpload(value), 0);
      }
    });
  }

  ngOnInit(): void {
    this.bindPaginatedDropdownFilter();
    this.destroyRef.onDestroy(() => {
      this.paginatedScrollCleanup?.();
      this.paginatedDropdownService.destroy(this.paginatedDropdownSessionId);
    });
    const config = this.inputFieldConfig();
    const fg = this.formGroup();
    const control = fg?.get(config.fieldName);

    if (config.disabledInput && control) {
      control.disable();
    }

    if (fg && control) {
      // Form mode: sync formControlValue from control and keep in sync
      this.formControlValue.set(control.value);
      control.valueChanges
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(value => {
          this.formControlValue.set(value);
          this.validationTrigger.update(v => v + 1);
        });
      // So validation errors re-render when status (valid/invalid) or touched/dirty change
      control.statusChanges
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(() => this.validationTrigger.update(v => v + 1));

      // When form validity or any control's touched state changes (e.g. markAllAsTouched on submit), re-check
      fg.statusChanges
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(() => this.validationTrigger.update(v => v + 1));
    }

    // Handle dependent dropdown (form mode only)
    if (fg) {
      this.setupDependentDropdown(config);
    }

    // Pre-populate autocomplete suggestions when value exists (edit / standalone)
    if (config.fieldType === EDataType.AUTOCOMPLETE && this.effectiveValue()) {
      const currentValue = this.effectiveValue();
      if (
        config.autocompleteConfig?.onSearch &&
        typeof currentValue === 'string' &&
        currentValue.trim()
      ) {
        this.autocompleteSuggestions.set([
          { label: currentValue, value: currentValue },
        ]);
      } else {
        this.autocompleteSuggestions.set(this.getAutocompleteOptions());
      }
    }

    this.setupRemoteAutocompleteSearch(config);

    if (fg && config.fieldType === EDataType.ATTACHMENTS && control) {
      control.valueChanges
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(value => {
          const hasFiles = Array.isArray(value) ? value.length > 0 : !!value;
          if (!hasFiles) {
            this.fileUploadRef?.clear();
            this.totalUploadedSize = 0;
          } else {
            this.updateFileUpload(value);
          }
        });
    }

    if (
      config.fieldType === EDataType.LINE_ITEMS &&
      fg &&
      config.lineItemsConfig
    ) {
      this.initializeLineItemsRows();
    }
  }

  /**
   * Setup dependent dropdown - watches parent field and updates options accordingly
   */
  private setupDependentDropdown(config: IInputFieldsConfig): void {
    const dropdownConfig = this.getDropdownLikeConfig(config);

    const dependentConfig = dropdownConfig?.dependentDropdown;
    if (!dependentConfig) {
      return;
    }

    const {
      dependsOnField,
      optionsProviderMethod,
      resetOnParentChange = true,
    } = dependentConfig;
    const fg = this.formGroup();
    if (!fg) {
      return;
    }
    const parentControl = fg.get(dependsOnField);
    const currentControl = fg.get(config.fieldName);

    if (!parentControl) {
      this.logger.warn(
        `Dependent dropdown: Parent field '${dependsOnField}' not found in form`
      );
      return;
    }

    this.dependentDropdownParentValue.set(parentControl.value);

    if (optionsProviderMethod) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const method = (this.appConfigurationService as any)[
        optionsProviderMethod
      ];
      if (typeof method !== 'function') {
        this.logger.warn(
          `Dependent dropdown: Method '${optionsProviderMethod}' not found on AppConfigurationService`
        );
        return;
      }
      const serviceMethod = method as (
        this: unknown,
        value: string
      ) => IOptionDropdown[];
      this.dependentOptionsProvider.set(parentValue =>
        serviceMethod.call(this.appConfigurationService, parentValue)
      );
    }

    const initialParentValue = parentControl.value;
    if (
      this.dependentOptionsProvider() &&
      initialParentValue &&
      config.fieldType === EDataType.AUTOCOMPLETE
    ) {
      this.autocompleteSuggestions.set(this.getAutocompleteOptions());
    }

    let previousParentValue: unknown = initialParentValue ?? null;

    parentControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((parentValue: unknown) => {
        this.dependentDropdownParentValue.set(parentValue);

        const parentValueChanged = previousParentValue !== parentValue;
        previousParentValue = parentValue;

        if (resetOnParentChange && parentValueChanged && currentControl) {
          if (config.fieldType === EDataType.MULTI_SELECT) {
            currentControl.setValue([]);
          } else {
            currentControl.setValue(null);
          }
        }

        if (config.fieldType === EDataType.AUTOCOMPLETE) {
          this.autocompleteSuggestions.set(this.getAutocompleteOptions());
        }
      });
  }

  private getDropdownLikeConfig(
    config: IInputFieldsConfig
  ):
    | NonNullable<IInputFieldsConfig['selectConfig']>
    | NonNullable<IInputFieldsConfig['multiSelectConfig']>
    | NonNullable<IInputFieldsConfig['autocompleteConfig']>
    | undefined {
    if (config.fieldType === EDataType.SELECT) {
      return config.selectConfig;
    }
    if (config.fieldType === EDataType.MULTI_SELECT) {
      return config.multiSelectConfig;
    }
    if (config.fieldType === EDataType.AUTOCOMPLETE) {
      return config.autocompleteConfig;
    }
    return undefined;
  }

  ngAfterViewInit(): void {
    if (
      this.inputFieldConfig().fieldType === EDataType.ATTACHMENTS &&
      this.shouldUpdateFileUpload(this.effectiveValue())
    ) {
      this.updateFileUpload(this.effectiveValue() as File[]);
    }
  }

  /** Shared options resolution for SELECT, MULTI_SELECT, and AUTOCOMPLETE */
  private getOptionsFromDropdownLikeConfig(
    dropdownConfig: {
      dependentDropdown?: { optionsProviderMethod?: string };
      dynamicDropdown?: {
        moduleName: string;
        dropdownName: string;
        filterByRole?: string[];
        employeeStatusFilter?: string[];
        archivedHandling?: 'disabled' | 'enabled' | 'hidden';
        includeLoggedInUser?: boolean;
      };
      optionsDropdown?: IOptionDropdown[];
      filterOptions?: { include?: string[]; exclude?: string[] };
    },
    dependentOptions: IOptionDropdown[] = []
  ): IOptionDropdown[] {
    let options: IOptionDropdown[] = [];

    if (dropdownConfig.dependentDropdown) {
      options = dropdownConfig.dependentDropdown.optionsProviderMethod
        ? dependentOptions
        : dropdownConfig.dynamicDropdown
          ? this.getDynamicDropdownOptions(dropdownConfig.dynamicDropdown)
          : (dropdownConfig.optionsDropdown ?? []);
    } else if (dropdownConfig.dynamicDropdown) {
      options = this.getDynamicDropdownOptions(dropdownConfig.dynamicDropdown);
      const extraOptions = dropdownConfig.optionsDropdown ?? [];
      if (extraOptions.length) {
        const existing = new Set(options.map(option => option.value));
        options = [
          ...options,
          ...extraOptions.filter(option => !existing.has(option.value)),
        ];
      }
    } else {
      options = dropdownConfig.optionsDropdown ?? [];
    }

    if (dropdownConfig.filterOptions) {
      options = filterOptionsByIncludeExclude(
        options,
        dropdownConfig.filterOptions.include ?? [],
        dropdownConfig.filterOptions.exclude ?? []
      );
    }

    if (dropdownConfig.dynamicDropdown?.includeLoggedInUser === false) {
      const selfId = this.authService.getCurrentUser()?.userId?.trim();
      if (selfId) {
        options = filterOptionsByIncludeExclude(options, [], [selfId]);
      }
    }

    options = this.applyEmployeeDropdownOptionRules(
      options,
      dropdownConfig.dynamicDropdown
    );

    return options;
  }

  private applyDropdownOptionFilters(
    dropdownConfig: {
      dynamicDropdown?: { includeLoggedInUser?: boolean };
      filterOptions?: { include?: string[]; exclude?: string[] };
    },
    options: IOptionDropdown[]
  ): IOptionDropdown[] {
    let nextOptions = options;
    if (dropdownConfig.filterOptions) {
      nextOptions = filterOptionsByIncludeExclude(
        nextOptions,
        dropdownConfig.filterOptions.include ?? [],
        dropdownConfig.filterOptions.exclude ?? []
      );
    }

    if (dropdownConfig.dynamicDropdown?.includeLoggedInUser === false) {
      const selfId = this.authService.getCurrentUser()?.userId?.trim();
      if (selfId) {
        nextOptions = filterOptionsByIncludeExclude(nextOptions, [], [selfId]);
      }
    }

    return nextOptions;
  }

  /** Ids a dropdown is narrowed to through `filterOptions.include`, if any. */
  private includedOptionIds(): string[] {
    const config = this.inputFieldConfig();
    const filterOptions =
      config.selectConfig?.filterOptions ??
      config.multiSelectConfig?.filterOptions ??
      config.autocompleteConfig?.filterOptions;
    return filterOptions?.include ?? [];
  }

  private paginatedDropdownQuery(): {
    dropdownName: string;
    filterByRole?: string[];
    employeeStatus?: string;
  } | null {
    const config = this.inputFieldConfig();
    const dropdown =
      config.selectConfig?.dynamicDropdown ??
      config.multiSelectConfig?.dynamicDropdown ??
      config.autocompleteConfig?.dynamicDropdown;
    if (
      !dropdown ||
      !this.paginatedDropdownService.isPaginatedDropdown(dropdown.dropdownName)
    ) {
      return null;
    }

    const statusFilter = dropdown.employeeStatusFilter ?? [];
    return {
      dropdownName: dropdown.dropdownName,
      filterByRole: dropdown.filterByRole,
      employeeStatus: statusFilter.length === 1 ? statusFilter[0] : undefined,
    };
  }

  private bindPaginatedDropdownFilter(): void {
    if (this.paginatedFilterReady || !this.paginatedDropdownQuery()) {
      return;
    }
    this.paginatedFilterReady = true;
    this.paginatedFilter$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(term => {
        this.paginatedDropdownService.search(
          this.paginatedDropdownSessionId,
          term
        );
      });

    this.paginatedAutocomplete$
      .pipe(
        debounceTime(300),
        switchMap(term => {
          const query = this.paginatedDropdownQuery();
          if (!query) {
            return of([] as IOptionDropdown[]);
          }
          return this.paginatedDropdownService.searchOnce({
            ...query,
            search: term,
          });
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(options => {
        this.autocompleteSuggestions.set(
          this.applyEmployeeDropdownOptionRules(
            this.applyDropdownOptionFilters(
              this.inputFieldConfig().autocompleteConfig ?? {},
              options
            ),
            this.inputFieldConfig().autocompleteConfig?.dynamicDropdown
          )
        );
      });
  }

  protected isPaginatedReferenceDropdown(): boolean {
    return this.paginatedDropdownQuery() !== null;
  }

  protected dropdownFilterEnabled(
    haveFilter: boolean | undefined,
    loadedLength: number
  ): boolean {
    if (this.isPaginatedReferenceDropdown()) {
      return (
        this.paginatedDropdownService.watch(this.paginatedDropdownSessionId)
          .totalRecords > this.ALL_DROPDOWN_CONFIG.DEFAULT_FILTER_LENGTH
      );
    }
    return (
      !!haveFilter &&
      loadedLength > this.ALL_DROPDOWN_CONFIG.DEFAULT_FILTER_LENGTH
    );
  }

  protected paginatedDropdownLoading(): boolean {
    return this.paginatedDropdownService.watch(this.paginatedDropdownSessionId)
      .loading;
  }

  onPaginatedDropdownShow(kind: 'select' | 'multi'): void {
    if (!this.isPaginatedReferenceDropdown()) {
      return;
    }
    this.paginatedDropdownService.loadFirst(this.paginatedDropdownSessionId);
    setTimeout(() => this.bindPaginatedDropdownScroll(kind));
  }

  onPaginatedDropdownHide(): void {
    this.paginatedScrollCleanup?.();
    this.paginatedScrollCleanup = undefined;
    if (!this.isPaginatedReferenceDropdown()) {
      return;
    }
    this.paginatedDropdownService.resetSearch(this.paginatedDropdownSessionId);
  }

  onPaginatedDropdownFilter(event: { filter?: string | null }): void {
    if (!this.isPaginatedReferenceDropdown()) {
      return;
    }
    this.paginatedFilter$.next(event.filter ?? '');
  }

  private bindPaginatedDropdownScroll(kind: 'select' | 'multi'): void {
    this.paginatedScrollCleanup?.();
    const wrapper =
      kind === 'select'
        ? this.selectRef?.itemsWrapper
        : this.multiSelectRef?.itemsWrapper;
    if (!wrapper) {
      return;
    }
    const onScroll = (): void => {
      const distanceFromBottom =
        wrapper.scrollHeight - wrapper.scrollTop - wrapper.clientHeight;
      if (distanceFromBottom <= wrapper.clientHeight) {
        this.paginatedDropdownService.loadMore(this.paginatedDropdownSessionId);
      }
    };
    wrapper.addEventListener('scroll', onScroll, { passive: true });
    this.paginatedScrollCleanup = (): void =>
      wrapper.removeEventListener('scroll', onScroll);
  }

  private getDynamicDropdownOptions(dynamicDropdown: {
    moduleName: string;
    dropdownName: string;
    filterByRole?: string[];
  }): IOptionDropdown[] {
    const { moduleName, dropdownName, filterByRole } = dynamicDropdown;
    if (filterByRole?.length) {
      const employeeMap = new Map<string, IOptionDropdown>();
      filterByRole.forEach(role =>
        this.appConfigurationService
          .getEmployeesByRole(role)
          .forEach(employee => employeeMap.set(employee.value, employee))
      );
      return Array.from(employeeMap.values());
    }

    return (
      this.appConfigurationService.getDropdown(moduleName, dropdownName)() ?? []
    );
  }

  private applyEmployeeDropdownOptionRules(
    options: IOptionDropdown[],
    dynamicDropdown?: {
      moduleName: string;
      dropdownName: string;
      employeeStatusFilter?: string[];
      archivedHandling?: 'disabled' | 'enabled' | 'hidden';
    }
  ): IOptionDropdown[] {
    if (!dynamicDropdown || !this.isEmployeeListDropdown(dynamicDropdown)) {
      return options;
    }

    let nextOptions = options;
    const statusFilter = (dynamicDropdown.employeeStatusFilter ?? [])
      .map(status => status.trim().toLowerCase())
      .filter(Boolean);

    if (statusFilter.length > 0) {
      const allowedStatuses = new Set(statusFilter);
      nextOptions = nextOptions.filter(option =>
        allowedStatuses.has(this.getEmployeeStatusFromDropdownOption(option))
      );
    }

    const archivedHandling = dynamicDropdown.archivedHandling ?? 'disabled';

    if (archivedHandling === 'hidden') {
      return nextOptions.filter(
        option =>
          this.getEmployeeStatusFromDropdownOption(option) !== 'archived'
      );
    }

    if (archivedHandling === 'enabled') {
      return nextOptions.map(option =>
        this.getEmployeeStatusFromDropdownOption(option) === 'archived'
          ? { ...option, disabled: false }
          : option
      );
    }

    return nextOptions.map(option =>
      this.getEmployeeStatusFromDropdownOption(option) === 'archived'
        ? { ...option, disabled: true }
        : option
    );
  }

  private isEmployeeListDropdown(dynamicDropdown: {
    moduleName: string;
    dropdownName: string;
  }): boolean {
    return (
      dynamicDropdown.moduleName === MODULE_NAMES.EMPLOYEE &&
      dynamicDropdown.dropdownName === CONFIGURATION_KEYS.EMPLOYEE.EMPLOYEE_LIST
    );
  }

  private getEmployeeStatusFromDropdownOption(option: IOptionDropdown): string {
    const optionData = option.data as { status?: string } | undefined;
    return optionData?.status?.trim().toLowerCase() ?? '';
  }

  private getDropdownOptions(): IOptionDropdown[] {
    const config = this.inputFieldConfig();
    const dropdownConfig =
      config.fieldType === EDataType.SELECT
        ? config.selectConfig
        : config.fieldType === EDataType.MULTI_SELECT
          ? config.multiSelectConfig
          : undefined;
    if (!dropdownConfig) {
      return [];
    }

    if (
      this.paginatedDropdownService.isPaginatedDropdown(
        dropdownConfig.dynamicDropdown?.dropdownName
      )
    ) {
      const paginatedOptions = this.paginatedDropdownService.watch(
        this.paginatedDropdownSessionId
      ).options;
      return this.applyEmployeeDropdownOptionRules(
        this.applyDropdownOptionFilters(dropdownConfig, paginatedOptions),
        dropdownConfig.dynamicDropdown
      );
    }

    const dependentConfig = dropdownConfig.dependentDropdown;
    if (dependentConfig && this.formGroup()) {
      if (
        this.isDependentParentValueEmpty(this.dependentDropdownParentValue())
      ) {
        return [];
      }
    }

    const options = this.getOptionsFromDropdownLikeConfig(
      dropdownConfig,
      this.dependentDropdownOptions()
    );

    return config.fieldType === EDataType.SELECT &&
      dependentConfig?.optionsProviderMethod
      ? this.withSavedSelectValue(options, config.selectConfig?.optionValue)
      : options;
  }

  /**
   * A saved value the parent's list no longer has (e.g. a city typed freely before the city field
   * became a dropdown) stays visible on edit instead of showing an empty select.
   */
  private withSavedSelectValue(
    options: IOptionDropdown[],
    optionValueKey = 'value'
  ): IOptionDropdown[] {
    const saved = this.effectiveValue();
    if (typeof saved !== 'string' || !saved.trim()) {
      return options;
    }
    const isListed = options.some(
      option =>
        (option as unknown as Record<string, unknown>)[optionValueKey] === saved
    );
    return isListed ? options : [...options, { label: saved, value: saved }];
  }

  private isDynamicDropdownLoading(): boolean {
    const config = this.inputFieldConfig();
    const dropdownConfig =
      config.fieldType === EDataType.SELECT
        ? config.selectConfig
        : config.fieldType === EDataType.MULTI_SELECT
          ? config.multiSelectConfig
          : undefined;

    const dynamicDropdown = dropdownConfig?.dynamicDropdown;
    if (!dynamicDropdown?.dropdownName) {
      return false;
    }

    if (
      this.paginatedDropdownService.isPaginatedDropdown(
        dynamicDropdown.dropdownName
      )
    ) {
      return this.paginatedDropdownService.watch(
        this.paginatedDropdownSessionId
      ).initialLoading;
    }

    return (
      this.appConfigurationService.isDropdownLoading(
        dynamicDropdown.dropdownName
      ) ||
      this.appConfigurationService.isConfigurationKeyLoading(
        dynamicDropdown.moduleName,
        dynamicDropdown.dropdownName
      )
    );
  }

  private getDynamicDropdownLoadingLabel(): string {
    const config = this.inputFieldConfig();
    const dropdownConfig =
      config.fieldType === EDataType.SELECT
        ? config.selectConfig
        : config.fieldType === EDataType.MULTI_SELECT
          ? config.multiSelectConfig
          : undefined;

    const dropdownName = dropdownConfig?.dynamicDropdown?.dropdownName;
    if (!dropdownName) {
      return 'Loading options...';
    }

    const loadingLabelByDropdownName: Partial<Record<string, string>> = {
      [CONFIGURATION_KEYS.COMPANY.COMPANY_LIST]: 'Loading companies...',
      [CONFIGURATION_KEYS.CONTRACTOR.CONTRACTOR_LIST]: 'Loading contractors...',
      [CONFIGURATION_KEYS.VENDOR.VENDOR_LIST]: 'Loading vendors...',
      [CONFIGURATION_KEYS.EMPLOYEE.EMPLOYEE_LIST]: 'Loading employees...',
      [CONFIGURATION_KEYS.ASSET.ASSET_LIST]: 'Loading assets...',
      [CONFIGURATION_KEYS.VEHICLE.VEHICLE_LIST]: 'Loading vehicles...',
      [CONFIGURATION_KEYS.PETRO_CARD.PETRO_CARD_LIST]: 'Loading petro cards...',
      [CONFIGURATION_KEYS.COMPANY_BANK_ACCOUNT.COMPANY_BANK_ACCOUNT_LIST]:
        'Loading company bank accounts...',
      [CONFIGURATION_KEYS.PROJECT.PROJECT_LIST]: 'Loading projects...',
      [CONFIGURATION_KEYS.PAYROLL.RULES_VERSION_LIST]:
        'Loading rules versions...',
    };

    return loadingLabelByDropdownName[dropdownName] ?? 'Loading options...';
  }

  getMultiSelectEmptyMessage(
    multiSelectConfig:
      | Partial<{
          dynamicDropdown?: { dropdownName: string };
          loading?: boolean;
          emptyMessage?: string;
        }>
      | undefined
  ): string {
    if (multiSelectConfig?.loading) {
      return multiSelectConfig.dynamicDropdown
        ? this.getDynamicDropdownLoadingLabel()
        : 'Loading options...';
    }

    return multiSelectConfig?.emptyMessage ?? 'No data found';
  }

  protected readonly dropdownCreateActionButtonConfig = computed(() => {
    const spec = this.getDropdownCreateSpec();
    if (!spec) {
      return null;
    }

    return {
      ...DEFAULT_BUTTON_CONFIG,
      id: EButtonActionType.ADD,
      label: spec.actionLabel ?? 'Add',
      icon: ICONS.COMMON.PLUS,
      variant: EButtonVariant.OUTLINED,
      severity: EButtonSeverity.PRIMARY,
      disabled: this.isDropdownCreateBlocked(spec),
      disabledTooltip: spec.parentRequiredReason,
    } satisfies Partial<IButtonConfig>;
  });

  /** A city can only be added under a chosen state. */
  private isDropdownCreateBlocked(spec: IDropdownCreateSpec): boolean {
    return (
      !!spec.parentRequiredReason &&
      this.isDependentParentValueEmpty(this.dependentDropdownParentValue())
    );
  }

  private getDropdownCreateSpec(): IDropdownCreateSpec | undefined {
    const config = this.inputFieldConfig();
    const spec = config.allowCreate;
    if (!spec?.component || config.disabledInput) {
      return undefined;
    }

    if (
      spec.permission &&
      !this.appPermissionService.hasPermission(spec.permission)
    ) {
      return undefined;
    }

    return spec;
  }

  protected onDropdownCreateAction(): void {
    const spec = this.getDropdownCreateSpec();
    if (!spec || this.isDropdownCreateBlocked(spec)) {
      return;
    }

    this.selectRef?.hide();
    this.multiSelectRef?.hide();

    if (spec.presentation === EDropdownCreatePresentation.DIALOG) {
      this.openDropdownCreateDialog(spec);
      return;
    }

    this.drawerService.showDrawer(spec.component, {
      header: spec.header ?? spec.actionLabel ?? 'Add',
      subtitle: spec.subtitle ?? '',
      size: EDrawerSize.LARGE,
      baseZIndex: 4000,
      componentData: { ...spec.componentInputs, fromDropdown: true },
    });
  }

  /** Opens over the current page or drawer, so the form being filled stays as it is. */
  private openDropdownCreateDialog(spec: IDropdownCreateSpec): void {
    const context: IDropdownCreateContext = {
      parentValue: this.dependentDropdownParentValue(),
      onCreated: option => this.selectCreatedDropdownOption(option),
    };

    this.confirmationDialogService.showConfirmationDialog(
      EButtonActionType.ADD,
      buildAddDropdownOptionDialogConfig(
        spec.header ?? spec.actionLabel ?? 'Add',
        spec.component
      ),
      null,
      false,
      false,
      { ...spec.componentInputs, context }
    );
  }

  /** Picks the option the create dialog added (or found), as the field's options carry it. */
  private selectCreatedDropdownOption(option: IOptionDropdown): void {
    const config = this.inputFieldConfig();
    const optionValueKey =
      (config.fieldType === EDataType.MULTI_SELECT
        ? config.multiSelectConfig?.optionValue
        : config.selectConfig?.optionValue) ?? 'value';
    const value = (option as unknown as Record<string, unknown>)[
      optionValueKey
    ];

    const control = this.formGroup()?.get(config.fieldName);
    if (!control) {
      this.onValueChange(value);
      return;
    }

    if (config.fieldType === EDataType.MULTI_SELECT) {
      const current = Array.isArray(control.value) ? control.value : [];
      control.setValue(current.includes(value) ? current : [...current, value]);
    } else {
      control.setValue(value);
    }
    control.markAsDirty();
    control.markAsTouched();
  }

  shouldShowMultiSelectToggleAll(
    multiSelectConfig:
      | Partial<{
          showToggleAll?: boolean;
        }>
      | undefined,
    options: IOptionDropdown[] | undefined
  ): boolean {
    if (!multiSelectConfig?.showToggleAll) {
      return false;
    }

    const hasSelectableOptions = (options ?? []).some(
      option => !option.disabled
    );
    return hasSelectableOptions;
  }

  private isDependentParentValueEmpty(value: unknown): boolean {
    if (value === null || value === undefined || value === '') {
      return true;
    }
    if (Array.isArray(value)) {
      return value.length === 0;
    }
    return false;
  }

  private dependsOnFieldDisplayLabel(
    dependsOnField: string,
    explicitLabel?: string
  ): string {
    const trimmed = explicitLabel?.trim();
    if (trimmed) {
      return trimmed;
    }
    return toTitleCase(dependsOnField.replace(/_/g, ' '));
  }

  /** When options are empty: dependent + parent not selected → hint; otherwise "No data found". */
  private getEmptyDropdownPlaceholderOption(): IOptionDropdown {
    if (this.isDynamicDropdownLoading()) {
      return {
        label: this.getDynamicDropdownLoadingLabel(),
        value: DROPDOWN_DISABLED_PLACEHOLDER_ROW_VALUE,
        disabled: true,
      };
    }

    const config = this.inputFieldConfig();
    const dropdownConfig =
      config.fieldType === EDataType.SELECT
        ? config.selectConfig
        : config.fieldType === EDataType.MULTI_SELECT
          ? config.multiSelectConfig
          : undefined;

    if (dropdownConfig?.loading === true) {
      return {
        label: 'Loading options...',
        value: DROPDOWN_DISABLED_PLACEHOLDER_ROW_VALUE,
        disabled: true,
      };
    }

    const dd = dropdownConfig?.dependentDropdown;
    if (!dd || !this.formGroup()) {
      return {
        label: dropdownConfig?.emptyMessage ?? 'No data found',
        value: DROPDOWN_DISABLED_PLACEHOLDER_ROW_VALUE,
        disabled: true,
      };
    }
    const parentVal = this.dependentDropdownParentValue();
    if (this.isDependentParentValueEmpty(parentVal)) {
      const parentName = this.dependsOnFieldDisplayLabel(
        dd.dependsOnField,
        dd.dependsOnFieldLabel
      );
      return {
        label: `Please select ${parentName} first`,
        value: DROPDOWN_DISABLED_PLACEHOLDER_ROW_VALUE,
        disabled: true,
      };
    }
    return {
      label: dropdownConfig?.emptyMessage ?? 'No data found',
      value: DROPDOWN_DISABLED_PLACEHOLDER_ROW_VALUE,
      disabled: true,
    };
  }

  getAutocompleteOptions(): IOptionDropdown[] {
    const { autocompleteConfig } = this.inputFieldConfig();
    if (!autocompleteConfig) {
      return [];
    }

    const dependentConfig = autocompleteConfig.dependentDropdown;
    if (dependentConfig && this.formGroup()) {
      if (
        this.isDependentParentValueEmpty(this.dependentDropdownParentValue())
      ) {
        return [];
      }
    }

    return this.getOptionsFromDropdownLikeConfig(
      autocompleteConfig,
      this.dependentDropdownOptions()
    );
  }

  getEditorToolbarOptions(
    editorConfig: Partial<IEditorFieldConfig> | undefined
  ): string[] {
    const filter = editorConfig?.toolbarFilter;
    const include = filter?.include ?? [];
    const exclude = filter?.exclude ?? [];

    if (include.length > 0) {
      return include;
    }
    if (exclude.length > 0) {
      const excludeSet = new Set<string>(exclude);
      return Object.values(EEditorToolbarOption).filter(
        opt => !excludeSet.has(opt)
      );
    }
    return [];
  }

  /**
   * Map our option string to Quill toolbar item. Dropdowns use {} with empty array so Quill uses theme defaults.
   */
  private static toQuillToolbarItem(opt: string): string | object | object[] {
    switch (opt) {
      case 'script_sub':
        return { script: 'sub' };
      case 'script_super':
        return { script: 'super' };
      case 'align':
        return { align: [] };
      case 'background':
        return { background: [] };
      case 'color':
        return { color: [] };
      case 'font':
        return { font: [] };
      case 'size':
        return { size: ['small', false, 'large', 'huge'] };
      case 'header':
        return { header: [1, 2, 3, 4, 5, 6, false] };
      case 'list':
        return [{ list: 'ordered' }, { list: 'bullet' }];
      case 'direction':
        return { direction: 'rtl' };
      default:
        return opt;
    }
  }

  getEditorModules(
    editorConfig: Partial<IEditorFieldConfig> | undefined
  ): { toolbar: (string | object)[][] } | undefined {
    const options = this.getEditorToolbarOptions(editorConfig);
    if (options.length === 0) {
      return undefined;
    }
    const items = options.flatMap(opt => {
      const item = InputFieldComponent.toQuillToolbarItem(opt);
      return Array.isArray(item) ? item : [item];
    });
    return { toolbar: [items] };
  }

  onAutocompleteComplete(event: { query: string }): void {
    const config = this.inputFieldConfig().autocompleteConfig;
    if (config?.onSearch) {
      this.autocompleteSearchQuery$.next(event.query ?? '');
      return;
    }

    if (this.paginatedDropdownQuery()) {
      this.paginatedAutocomplete$.next(event.query ?? '');
      return;
    }

    const options = this.getAutocompleteOptions();
    const filterBy = config?.filterBy ?? 'label';
    const query = (event.query ?? '').trim().toLowerCase();

    const filtered = query
      ? options.filter(item => {
          const label = String(
            item[filterBy as keyof IOptionDropdown] ?? item.label ?? ''
          ).toLowerCase();
          return label.includes(query);
        })
      : options;

    this.autocompleteSuggestions.set(filtered);
  }

  private setupRemoteAutocompleteSearch(config: IInputFieldsConfig): void {
    const { autocompleteConfig } = config;
    if (
      config.fieldType !== EDataType.AUTOCOMPLETE ||
      !autocompleteConfig?.onSearch ||
      this.autocompleteRemoteSearchInitialized
    ) {
      return;
    }

    this.autocompleteRemoteSearchInitialized = true;
    const { onSearch } = autocompleteConfig;
    const debounceMs = autocompleteConfig.remoteSearchDebounceMs ?? 300;

    this.autocompleteSearchQuery$
      .pipe(
        debounceTime(debounceMs),
        distinctUntilChanged(),
        switchMap(query =>
          onSearch((query ?? '').trim()).pipe(
            catchError(() => of([] as IOptionDropdown[]))
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(suggestions => {
        this.autocompleteSuggestions.set(suggestions);
      });
  }

  /**
   * When forceSelection is false: sync typed text on blur (form: setValue; standalone: emit).
   */
  onAutocompleteBlur(event: Event): void {
    const config = this.inputFieldConfig();
    if (
      config.fieldType !== EDataType.AUTOCOMPLETE ||
      config.autocompleteConfig?.forceSelection ||
      config.autocompleteConfig?.multiple
    ) {
      return;
    }
    const targetInput = event.target as HTMLInputElement | null;
    const typedValue = targetInput?.value?.trim() ?? '';
    if (this.isFormMode()) {
      const fg = this.formGroup();
      const control = fg?.get(config.fieldName);
      if (control && typedValue !== control.value) {
        control.setValue(typedValue, { emitEvent: true });
      }
    } else {
      this.onValueChange(typedValue);
    }
  }

  onChipValuesChange(chips: unknown[]): void {
    const config = this.inputFieldConfig();
    if (!config.autocompleteConfig?.multiple) {
      return;
    }
    const values = Array.isArray(chips) ? chips : [];
    if (this.isFormMode()) {
      const control = this.formGroup()?.get(config.fieldName);
      if (control) {
        control.setValue(values);
        control.markAsDirty();
        control.markAsTouched();
        control.updateValueAndValidity();
        this.formControlValue.set(values);
        this.validationTrigger.update(v => v + 1);
        this.onFieldChange.emit(true);
      }
    } else {
      this.onValueChange(values);
    }
  }

  /**
   * When optionValue is 'label': ensure value is label string on select.
   */
  onAutocompleteSelect(event: { value: IOptionDropdown }): void {
    const config = this.inputFieldConfig();
    if (config.fieldType !== EDataType.AUTOCOMPLETE) {
      return;
    }
    const optionLabel = config.autocompleteConfig?.optionLabel ?? 'label';
    const optionValue = config.autocompleteConfig?.optionValue ?? 'value';
    if (optionValue !== 'label' || !event?.value) {
      this.onValueChange(event.value);
      return;
    }
    const item = event.value as unknown as Record<string, unknown>;
    const label = String(item[optionLabel] ?? event.value?.label ?? '');
    if (this.isFormMode()) {
      this.formGroup()?.get(config.fieldName)?.setValue(label, {
        emitEvent: true,
      });
    } else {
      this.onValueChange(label);
    }
  }

  onChoosingFile(chooseCallback: () => void): void {
    if (this.inputFieldConfig().disabledInput) {
      return;
    }
    chooseCallback();
  }

  onRemovingSelectedFile(
    event: FileRemoveEvent,
    removeFileCallback: (event: FileRemoveEvent, index: number) => void,
    index: number
  ): void {
    removeFileCallback(event, index);
  }

  onClearAllSelectedFiles(
    event: FileRemoveEvent,
    clearCallback: (event: FileRemoveEvent) => void
  ): void {
    clearCallback(event);
    this.totalUploadedSize = 0;
    if (this.isFormMode()) {
      const fg = this.formGroup();
      fg?.get(this.inputFieldConfig().fieldName)?.setValue([]);
    } else {
      this.onValueChange([]);
    }
  }

  onFilesSelected(event: FileSelectEvent): void {
    if (this.inputFieldConfig().disabledInput) {
      return;
    }
    const files = event.currentFiles;
    this.totalUploadedSize = files.reduce((acc, file) => acc + file.size, 0);
    if (this.isFormMode()) {
      const fg = this.formGroup();
      const control = fg?.get(this.inputFieldConfig().fieldName);
      if (!control) {
        return;
      }
      control.setValue(files);
      control.markAsDirty();
      control.updateValueAndValidity();
      this.onFieldChange.emit(true);
    } else {
      this.onFieldChange.emit(files);
    }
  }

  onFileRemoved(event: FileRemoveEvent): void {
    this.totalUploadedSize -= event.file.size;
    if (this.isFormMode()) {
      const control = this.formGroup()?.get(this.inputFieldConfig().fieldName);
      const currentFiles = (control?.value as File[]) ?? [];
      const updatedFiles = currentFiles.filter(file => file !== event.file);
      control?.setValue(updatedFiles);
    } else {
      const currentFiles = (this.effectiveValue() as File[]) ?? [];
      const updatedFiles = currentFiles.filter(file => file !== event.file);
      this.onValueChange(updatedFiles);
    }
  }

  private shouldUpdateFileUpload(files: unknown): files is File[] {
    return (
      Array.isArray(files) &&
      files.length > 0 &&
      files.every(file => file instanceof File)
    );
  }

  private updateFileUpload(files: File[]): void {
    if (!this.fileUploadRef) {
      return;
    }

    // Use requestAnimationFrame for better performance than setTimeout
    requestAnimationFrame(() => {
      if (!this.fileUploadRef) {
        return;
      }

      try {
        // Clear and set files
        this.fileUploadRef.clear();
        this.fileUploadRef.files = [...files];

        // Update total size
        this.totalUploadedSize = files.reduce(
          (sum, file) => sum + file.size,
          0
        );

        // Trigger change detection
        this.triggerFileUploadChangeDetection();
      } catch (error) {
        this.logger.error('Failed to update file upload', error);
      }
    });
  }

  private triggerFileUploadChangeDetection(): void {
    // Trigger PrimeNG FileUpload internal change detection
    const fileUploadCd = this.fileUploadRef?.['cd'];
    if (fileUploadCd && typeof fileUploadCd.detectChanges === 'function') {
      fileUploadCd.markForCheck();
      fileUploadCd.detectChanges();
    }
  }

  openFilePreview(files: File | File[]): void {
    if (!files) {
      return;
    }

    const filesArray: File[] = Array.isArray(files) ? files : [files];

    if (!filesArray.length) {
      return;
    }

    const mediaItems: IGalleryInputData[] = filesArray.map(file => {
      return {
        mediaKey: file.name,
        actualMediaUrl: URL.createObjectURL(file),
        thumbnailMediaUrl: URL.createObjectURL(file),
      };
    });

    this.galleryService.show(mediaItems);
  }

  checkIsFieldInvalid(fieldName: string): boolean {
    const fg = this.formGroup();
    if (!fg) {
      return false;
    }
    const control = fg.get(fieldName);
    return control
      ? control.invalid && (control.dirty || control.touched)
      : false;
  }

  onChange(): void {
    this.onFieldChange.emit(true);
  }

  /**
   * Blocks disallowed keystrokes for TEXT / TEXT_AREA when `textConfig.regex` is set.
   */
  onTextKeyDown(event: KeyboardEvent): void {
    const strip = this.getTextRegex();
    if (!strip) {
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    if (event.isComposing) {
      return;
    }
    const { key } = event;
    if (key.length !== 1) {
      return;
    }
    const invalid = invalidCharsPatternFromStrip(strip);
    if (invalid.test(key)) {
      event.preventDefault();
    }
  }

  /**
   * Catches insertion paths that keydown can miss (e.g. some mobile keyboards).
   * Paste / drop still goes through; `(input)` + `normalizeTextFieldValue` sanitizes the full string.
   */
  onTextBeforeInput(event: Event): void {
    const strip = this.getTextRegex();
    if (!strip) {
      return;
    }
    const e = event as InputEvent;
    if (e.isComposing) {
      return;
    }
    if (e.inputType === 'insertFromPaste' || e.inputType === 'insertFromDrop') {
      return;
    }
    if (e.data === null || e.data === '') {
      return;
    }
    const invalid = invalidCharsPatternFromStrip(strip);
    if (invalid.test(e.data)) {
      e.preventDefault();
    }
  }

  private getTextRegex(): RegExp | null {
    const config = this.inputFieldConfig();
    if (
      config.fieldType !== EDataType.TEXT &&
      config.fieldType !== EDataType.TEXT_AREA
    ) {
      return null;
    }
    return config.textConfig?.regex ?? null;
  }

  /** Mark form control as touched on blur so validation errors can show (invalid + touched). */
  onBlur(): void {
    if (!this.isFormMode()) {
      return;
    }
    const control = this.formGroup()?.get(this.inputFieldConfig().fieldName);
    if (control && !control.touched) {
      control.markAsTouched();
      this.validationTrigger.update(v => v + 1);
    }
  }

  /** Period-picker calendars (range filters with `periodPicker`) get the Dates / Month / Year tabs. */
  protected isDatePeriodPicker(
    dateConfig: Partial<IDateFieldConfig> | undefined
  ): boolean {
    return (
      !!dateConfig?.periodPicker &&
      dateConfig.selectionMode === EDateSelectionMode.Range
    );
  }

  /** The calendar view: the picked tab for a period picker, otherwise the configured view. */
  protected datePickerView(
    dateConfig: Partial<IDateFieldConfig> | undefined
  ): ECalendarView {
    return this.isDatePeriodPicker(dateConfig)
      ? this.datePeriodView()
      : (dateConfig?.calendarView ?? ECalendarView.Date);
  }

  protected setDatePeriodView(view: ECalendarView): void {
    this.datePeriodView.set(view);
  }

  /**
   * Month / Year tab: the calendar only reports the clicked month or year as a half range,
   * so that change is skipped here and {@link onDatePeriodSelect} sets the whole period.
   */
  onDateModelChange(value: unknown): void {
    if (
      this.isDatePeriodPicker(this.inputFieldConfig().dateConfig) &&
      this.datePeriodView() !== ECalendarView.Date
    ) {
      return;
    }
    this.onValueChange(value);
  }

  /** Month / Year tab: one click selects the whole month or year, then the panel closes. */
  onDatePeriodSelect(date: Date, picker: DatePicker): void {
    const view = this.datePeriodView();
    if (
      !this.isDatePeriodPicker(this.inputFieldConfig().dateConfig) ||
      view === ECalendarView.Date ||
      !(date instanceof Date)
    ) {
      return;
    }
    this.applyDatePeriodRange(getDatePeriodRange(view, date), picker);
  }

  onDatePeriodPreset(preset: EDatePeriodPreset, picker: DatePicker): void {
    this.applyDatePeriodRange(getDatePeriodPresetRange(preset), picker);
  }

  /** A preset that falls wholly outside the allowed dates (e.g. future-only) is disabled. */
  protected isDatePeriodPresetDisabled(
    preset: EDatePeriodPreset,
    dateConfig: Partial<IDateFieldConfig> | undefined
  ): boolean {
    return !clampDateRange(
      getDatePeriodPresetRange(preset),
      dateConfig?.minDate,
      dateConfig?.maxDate
    );
  }

  private applyDatePeriodRange(range: [Date, Date], picker: DatePicker): void {
    const { dateConfig } = this.inputFieldConfig();
    const clamped = clampDateRange(
      range,
      dateConfig?.minDate,
      dateConfig?.maxDate
    );
    if (!clamped) {
      return;
    }
    this.onValueChange(clamped);
    setTimeout(() => picker.hideOverlay(), 0);
  }

  /** Every opening starts on the Dates tab; then the usual close handling. */
  onDatePickerClose(): void {
    this.datePeriodView.set(ECalendarView.Date);
    this.onDateRangePanelClose();
  }

  /**
   * Range + `rangeAutoCompleteEndWithStart`: if the panel closes with only a start date,
   * set end = start (single-day range). Must run on close — doing this on every value
   * change breaks selecting a true start/end range in the calendar.
   */
  onDateRangePanelClose(): void {
    const config = this.inputFieldConfig();
    if (
      config.fieldType !== EDataType.DATE ||
      config.dateConfig?.selectionMode !== EDateSelectionMode.Range ||
      !config.dateConfig?.rangeAutoCompleteEndWithStart
    ) {
      return;
    }
    setTimeout(() => {
      if (this.isFormMode()) {
        const control = this.formGroup()?.get(config.fieldName);
        if (!control) {
          return;
        }
        const v = control.value;
        if (!this.isIncompleteDateRangeValue(v)) {
          return;
        }
        const start = v[0];
        const next: [Date, Date] = [start, new Date(start.getTime())];
        control.setValue(next);
        control.markAsDirty();
        control.updateValueAndValidity();
        this.formControlValue.set(next);
        this.validationTrigger.update(x => x + 1);
        this.onFieldChange.emit(true);
      } else {
        const v = this.effectiveValue();
        if (!this.isIncompleteDateRangeValue(v)) {
          return;
        }
        const start = v[0];
        const next: [Date, Date] = [start, new Date(start.getTime())];
        this.onFieldChange.emit(next);
      }
    }, 0);
  }

  private isIncompleteDateRangeValue(
    v: unknown
  ): v is [Date, null | undefined] {
    if (
      !Array.isArray(v) ||
      !(v[0] instanceof Date) ||
      (v[1] !== null && v[1] !== undefined)
    ) {
      return false;
    }
    return !Number.isNaN(v[0].getTime());
  }

  /**
   * Single handler for value changes: form mode = update control; standalone = emit value.
   * Event can be input event, checkbox event, or raw value.
   */
  onValueChange(eventOrValue: unknown): void {
    let value: unknown;
    if (this.isInputEvent(eventOrValue)) {
      value = eventOrValue.target.value;
    } else if (this.isCheckboxEvent(eventOrValue)) {
      value = eventOrValue.checked;
    } else {
      value = eventOrValue;
    }

    if (this.isFormMode()) {
      const config = this.inputFieldConfig();
      const fg = this.formGroup();
      const control = fg?.get(config.fieldName);
      if (!control) {
        return;
      }

      let valueToSet = value;
      // Range datepicker: ngModelChange gives [start, end] or [start, null]. Use as-is. Single Date fallback -> [date, null].
      if (
        config.fieldType === EDataType.DATE &&
        config.dateConfig?.selectionMode === EDateSelectionMode.Range
      ) {
        const isRangeArray =
          Array.isArray(valueToSet) &&
          (valueToSet.length === 1 || valueToSet.length === 2) &&
          (valueToSet[0] instanceof Date || valueToSet[0] === null) &&
          (valueToSet[1] === undefined ||
            valueToSet[1] instanceof Date ||
            valueToSet[1] === null);
        if (!isRangeArray && valueToSet instanceof Date) {
          valueToSet = [valueToSet, null];
        } else if (isRangeArray) {
          valueToSet = valueToSet as [Date | null, Date | null | undefined];
        }
      }
      if (
        (config.fieldType === EDataType.TEXT ||
          config.fieldType === EDataType.TEXT_AREA) &&
        typeof valueToSet === 'string'
      ) {
        valueToSet = this.normalizeTextFieldValue(valueToSet, config);
      }
      control.setValue(valueToSet);
      control.markAsDirty();
      control.updateValueAndValidity();
      this.formControlValue.set(valueToSet);
      this.validationTrigger.update(v => v + 1);
      this.onFieldChange.emit(true);
    } else {
      const config = this.inputFieldConfig();
      let out = value;
      if (
        (config.fieldType === EDataType.TEXT ||
          config.fieldType === EDataType.TEXT_AREA) &&
        typeof out === 'string'
      ) {
        out = this.normalizeTextFieldValue(out, config);
      }
      this.onFieldChange.emit(out);
    }
  }

  private isInputEvent(event: unknown): event is InputEventLike {
    return (
      typeof event === 'object' &&
      event !== null &&
      'target' in event &&
      typeof (event as InputEventLike).target === 'object' &&
      (event as InputEventLike).target !== null &&
      'value' in (event as InputEventLike).target
    );
  }

  private isCheckboxEvent(event: unknown): event is CheckboxEventLike {
    return typeof event === 'object' && event !== null && 'checked' in event;
  }

  getAllowedFileTypes(separator = ', ', forLabel = false): string {
    const { fileConfig } = this.inputFieldConfig();
    if (!fileConfig) {
      return '';
    }

    const acceptedFileTypes = fileConfig.acceptFileTypes ?? [];
    const acceptedFileTypesUpperCase = acceptedFileTypes.map(type =>
      type?.toString().toUpperCase()
    );

    if (forLabel) {
      return arrayToString(acceptedFileTypesUpperCase, separator);
    }

    const finalAcceptedFileTypes = [
      ...acceptedFileTypesUpperCase,
      ...acceptedFileTypes,
    ];

    return arrayToString(finalAcceptedFileTypes, separator);
  }

  isImageFile(file: File): boolean {
    if (!file) {
      return false;
    }

    const imageExtensions = APP_CONFIG.MEDIA_CONFIG.IMAGE;
    const extension = stringToArray(file.type, '/')[1];
    return imageExtensions.includes(extension);
  }

  protected formatSize = formatFileSize;

  getFileUploadButtonConfig(buttonName: string): Partial<IButtonConfig> {
    const config: Record<string, Partial<IButtonConfig>> = {
      viewMedia: {
        ...COMMON_ROW_ACTIONS.VIEW,
        tooltip: 'View Media',
        rounded: true,
        variant: this.ALL_BUTTON_VARIANTS.OUTLINED,
      },
      deleteMedia: {
        ...COMMON_ROW_ACTIONS.DELETE,
        tooltip: 'Delete Media',
        rounded: true,
        variant: this.ALL_BUTTON_VARIANTS.OUTLINED,
      },
      uploadMedia: {
        id: this.ALL_BUTTON_ACTION_TYPES.VIEW,
        icon: this.ALL_MEDIA_ICONS.COMMON.CLOUD_UPLOAD,
        tooltip: 'Upload Media',
        rounded: true,
        variant: this.ALL_BUTTON_VARIANTS.OUTLINED,
      },
    } as const;

    return config[buttonName] ?? {};
  }

  getErrorMessage(fieldName: string): string {
    const fg = this.formGroup();
    if (!fg) {
      return '';
    }
    const control = fg.get(fieldName);
    if (!control) {
      return '';
    }

    const { errors } = control;
    if (!errors) {
      return '';
    }

    if (errors['required']) {
      return 'This field is required';
    }
    // A validator can give its own message: { customMessage: '...' }.
    if (typeof errors['customMessage'] === 'string') {
      return errors['customMessage'];
    }
    if (errors['email']) {
      return 'Please enter a valid email address';
    }
    if (errors['minlength']) {
      return `Minimum length is ${errors['minlength'].requiredLength} characters`;
    }
    if (errors['maxlength']) {
      return `Maximum length is ${errors['maxlength'].requiredLength} characters`;
    }
    if (errors['exactDigitLength']) {
      const e = errors['exactDigitLength'];
      return typeof e === 'string' ? e : 'Invalid number length';
    }
    if (errors['minDigitLength']) {
      const e = errors['minDigitLength'];
      return typeof e === 'string' ? e : 'Minimum digit length not met';
    }
    if (errors['maxDigitLength']) {
      const e = errors['maxDigitLength'];
      return typeof e === 'string' ? e : 'Maximum digit length exceeded';
    }
    if (errors['min']) {
      return `Minimum value is ${errors['min'].min}`;
    }
    if (errors['max']) {
      return `Maximum value is ${errors['max'].max}`;
    }
    if (errors['hasSpecialChars']) {
      return 'Text should not contain any special characters';
    }
    if (errors['minFileLimit']) {
      return `Please upload at least ${errors['minFileLimitValue']} file(s).`;
    }
    if (errors['fileLimit']) {
      return `You can upload a maximum ${errors['fileLimitValue']} files.`;
    }
    if (errors['fileSize']) {
      return `You can upload a maximum  ${this.formatSize(errors['fileSizeValue'])} files.`;
    }
    if (errors['fileFormat']) {
      return `Only allowed file types are ${arrayToString(errors['fileFormatValue'], ', ')}`;
    }
    if (errors['pattern']) {
      return 'Please enter a valid email address';
    }
    if (errors['mismatch']) {
      return 'Passwords do not match';
    }
    if (errors['insufficientWalletBalance']) {
      const e = errors['insufficientWalletBalance'];
      return typeof e === 'string'
        ? e
        : 'Insufficient wallet balance. Please recharge first.';
    }

    return 'Invalid value';
  }

  private normalizeTextFieldValue(
    value: string,
    config: IInputFieldsConfig
  ): string {
    let v = this.applyTextInputAccept(value, config.textConfig);
    if (config.textConfig?.textCase) {
      v = this.applyTextCase(v, config.textConfig.textCase);
    }
    return v;
  }

  private applyTextInputAccept(
    value: string,
    textConfig?: Partial<ITextFieldConfig>
  ): string {
    const strip = textConfig?.regex;
    if (!strip) {
      return value;
    }
    return value.replace(strip, '');
  }

  private applyTextCase(value: string, textCase: ETextCase): string {
    return textCase === ETextCase.UPPERCASE
      ? toUpperCase(value)
      : textCase === ETextCase.LOWERCASE
        ? toLowerCase(value)
        : textCase === ETextCase.TITLECASE
          ? toTitleCase(value)
          : textCase === ETextCase.SENTENCECASE
            ? toSentenceCase(value)
            : value;
  }

  protected buildLineItemFieldConfig(
    column: ILineItemsTableColumn,
    rowIndex: number
  ): IInputFieldsConfig {
    return this.inputFieldConfigService.buildLineItemCellFieldConfig(
      column,
      rowIndex
    );
  }

  protected addLineItemRow(): void {
    const formArray = this.lineItemsFormArray();
    const resolved = this.resolvedLineItemsConfig();

    if (!formArray || !resolved) {
      return;
    }

    formArray.push(this.createLineItemRowGroup(undefined, resolved));
    this.lineItemsRevision.update(value => value + 1);
  }

  protected removeLineItemRow(index: number): void {
    const formArray = this.lineItemsFormArray();
    const minRows = this.resolvedLineItemsConfig()?.minRows ?? 1;

    if (!formArray || formArray.length <= minRows) {
      return;
    }

    formArray.removeAt(index);
    this.lineItemsRevision.update(value => value + 1);
  }

  protected canRemoveLineItemRow(): boolean {
    const formArray = this.lineItemsFormArray();
    const minRows = this.resolvedLineItemsConfig()?.minRows ?? 1;
    return !!formArray && formArray.length > minRows;
  }

  private initializeLineItemsRows(): void {
    const formArray = this.lineItemsFormArray();
    const resolved = this.resolvedLineItemsConfig();

    if (!formArray || !resolved || formArray.length > 0) {
      return;
    }

    for (let index = 0; index < resolved.minRows; index += 1) {
      formArray.push(this.createLineItemRowGroup(undefined, resolved));
    }

    this.lineItemsRevision.update(value => value + 1);
  }

  private createLineItemRowGroup(
    values: Record<string, unknown> | undefined,
    tableConfig: IResolvedLineItemsTableConfig
  ): FormGroup {
    const groupConfig: Record<string, [unknown, ...unknown[]]> = {};

    tableConfig.columns.forEach(column => {
      const fieldConfig =
        this.inputFieldConfigService.buildLineItemCellFieldConfig(column, 0);
      groupConfig[column.fieldName] = [
        values?.[column.fieldName] ?? column.defaultValue ?? null,
        fieldConfig.validators ?? [],
      ];
    });

    return this.fb.group(groupConfig);
  }
}

function selectedDropdownIds(value: unknown): string[] {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed ? [trimmed] : [];
  }
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .filter((item): item is string => typeof item === 'string')
    .map(item => item.trim())
    .filter(Boolean);
}
