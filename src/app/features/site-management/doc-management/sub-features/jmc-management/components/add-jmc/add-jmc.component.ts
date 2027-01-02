import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  effect,
  inject,
  input,
  OnInit,
  Signal,
  signal,
} from '@angular/core';
import { injectAddDocDrawer } from '@features/site-management/doc-management/shared/utils/add-doc-drawer.util';
import { ButtonComponent } from '@shared/components/button/button.component';
import { presetBlockedMessage } from '@features/site-management/doc-management/shared/utils/preset-option.util';
import { ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { defer, finalize, map, of, switchMap } from 'rxjs';

import { FormBase } from '@shared/base/form.base';
import {
  IDialogActionHandler,
  IFinancialFileUploadResponseDto,
  IInputFieldsConfig,
  IOptionDropdown,
  ITrackedFields,
} from '@shared/types';
import {
  AttachmentsService,
  ConfirmationDialogService,
} from '@shared/services';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';

import { ADD_JMC_FORM_CONFIG } from '../../config';
import { buildAddPoCreateSpec } from '@features/site-management/doc-management/sub-features/po-management/config/form/add-po-create.config';
import { JmcService } from '../../services/jmc.service';
import {
  IAddJmcFormDto,
  IAddJmcResponseDto,
  IAddJmcUIFormDto,
} from '../../types/jmc.dto';
import { PoService } from '@features/site-management/doc-management/sub-features/po-management/services/po.service';
import {
  IPoDropdownGetRequestDto,
  IPoDropdownRecordDto,
} from '@features/site-management/doc-management/sub-features/po-management/types/po.dto';
import { ProjectService } from '@features/site-management/project-management/services/project.service';
import { IProjectOverviewGetResponseDto } from '@features/site-management/project-management/types/project.dto';
import {
  applyProjectDateRangeFromOverview,
  resetProjectDateField,
  setProjectDateFieldLoading,
} from '@features/site-management/project-management/utility/project-overview-date.util';

@Component({
  selector: 'app-add-jmc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ButtonComponent, InputFieldComponent, ReactiveFormsModule],
  templateUrl: './add-jmc.component.html',
  styleUrl: './add-jmc.component.scss',
})
export class AddJmcComponent
  extends FormBase<IAddJmcUIFormDto>
  implements OnInit, IDialogActionHandler
{
  private readonly jmcService = inject(JmcService);
  private readonly poService = inject(PoService);
  private readonly projectService = inject(ProjectService);
  private readonly attachmentsService = inject(AttachmentsService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  private trackedJmcUiFields!: ITrackedFields<IAddJmcUIFormDto>;
  private isNoJmcTracked!: Signal<boolean | null | undefined>;
  private poNumberTracked: Signal<string | null | undefined> | undefined;
  private readonly poOptions = signal<
    IOptionDropdown<IPoDropdownRecordDto['meta']>[]
  >([]);

  /** Hidden when no JMC is selected; shown when unset (default) or a JMC exists. */
  protected readonly showJmcDetails = computed(() => !this.isNoJmcTracked());

  /** No JMC is only allowed on a supply-item PO. */
  protected readonly showNoJmcOption = computed(() => {
    const poId = this.poNumberTracked?.();
    if (typeof poId !== 'string' || !poId) {
      return false;
    }

    const poType = this.poOptions().find(option => option.value === poId)?.data
      ?.poType;
    return poType === 'SUPPLY_ITEM';
  });

  // Inputs come from the dialog; in a drawer the same values come from DRAWER_DATA.
  private readonly drawer = injectAddDocDrawer();
  protected readonly inDrawer = this.drawer.isOpen;
  protected readonly onSuccess = input<() => void>();
  protected readonly docContext = input<EDocContext>();
  protected readonly projectName = input<string>();
  // Both openers pass the side; Sales is only the type's fallback.
  protected readonly side = computed(
    (): EDocContext =>
      this.docContext() ?? this.drawer.docContext ?? EDocContext.SALES
  );
  protected readonly projectId = computed(
    () => this.projectName() ?? this.drawer.projectName
  );
  /** The dialog already shows the project and the PO: the form asks only for the rest. */
  protected readonly hideKnownFields = input(false);
  protected readonly showProjectField = computed(
    () => !this.hideKnownFields() || !this.projectId()
  );
  protected readonly isSystemGenerated = input(false);
  /** Picks this PO once the project's POs load (the bills list opens the form on a PO). */
  protected readonly poId = input<string>();

  /** PO to pick after the next PO load: the preset id, or the number of a PO just added. */
  private pendingPo: { id?: string; poNumber?: string } | null = null;
  private isDestroyed = false;

  constructor() {
    super();
    effect(() => {
      if (this.trackedJmcUiFields && this.trackedJmcUiFields.projectName) {
        const siteId = this.trackedJmcUiFields.projectName();
        if (siteId && typeof siteId === 'string') {
          this.applyPoCreateSpec(siteId);
          this.loadProjectDateRange(siteId);
          this.loadPoOptions(siteId);
          return;
        }

        this.resetJmcDateField();
      }
    });

    effect(() => {
      if (this.showNoJmcOption() || !this.form) {
        return;
      }

      const control = this.form.formGroup.get('isNoJmc');
      if (control?.value) {
        control.setValue(false);
      }
    });
  }

  ngOnInit(): void {
    this.destroyRef.onDestroy(() => (this.isDestroyed = true));
    const presetPoId = this.poId();
    this.pendingPo = presetPoId ? { id: presetPoId } : null;

    this.form = this.formService.createForm<IAddJmcUIFormDto>(
      ADD_JMC_FORM_CONFIG,
      {
        destroyRef: this.destroyRef,
        context: {
          isSystemGenerated: this.isSystemGenerated(),
        },
        defaultValues: {
          projectName: this.projectId(),
        },
      }
    );

    const trackedFields: (keyof IAddJmcUIFormDto)[] = ['projectName'];

    this.trackedJmcUiFields =
      this.formService.trackMultipleFieldChanges<IAddJmcUIFormDto>(
        this.form.formGroup,
        trackedFields,
        this.destroyRef
      );

    this.isNoJmcTracked = this.formService.trackFieldChanges(
      this.form.formGroup,
      'isNoJmc',
      this.destroyRef
    );
    this.poNumberTracked = this.formService.trackFieldChanges(
      this.form.formGroup,
      'poNumber',
      this.destroyRef
    );

    if (this.isSystemGenerated()) {
      this.setupJmcItemNameTypeahead();
      queueMicrotask(() => this.changeDetectorRef.detectChanges());
    }
  }

  private setupJmcItemNameTypeahead(): void {
    const itemsConfig = this.form.fieldConfigs.items;
    const lineItemsConfig = itemsConfig?.lineItemsConfig;
    const itemNameField = lineItemsConfig?.fields?.['itemName'];

    if (!itemsConfig || !lineItemsConfig || !itemNameField) {
      return;
    }

    this.form.fieldConfigs.items = {
      ...itemsConfig,
      lineItemsConfig: {
        ...lineItemsConfig,
        fields: {
          ...lineItemsConfig.fields,
          itemName: {
            ...itemNameField,
            autocompleteConfig: {
              ...itemNameField.autocompleteConfig,
              onSearch: (query: string) => {
                const search = query.trim();
                return this.jmcService
                  .getJmcItemSuggestions(search ? { search } : {})
                  .pipe(
                    map(response =>
                      response.records.map(name => ({
                        label: name,
                        value: name,
                      }))
                    )
                  );
              },
              remoteSearchDebounceMs: 300,
            },
          },
        },
      },
    } as IInputFieldsConfig;
  }

  private loadProjectDateRange(projectId: string): void {
    setProjectDateFieldLoading(this.form, 'jmcDate', true);
    queueMicrotask(() => this.changeDetectorRef.detectChanges());

    this.projectService
      .getProjectOverview(projectId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: IProjectOverviewGetResponseDto) => {
          applyProjectDateRangeFromOverview(
            this.form,
            'jmcDate',
            ADD_JMC_FORM_CONFIG.fields.jmcDate.dateConfig,
            response
          );
          queueMicrotask(() => this.changeDetectorRef.detectChanges());
        },
        error: error => {
          this.logger.error('Failed to load project overview', error);
          this.resetJmcDateField();
        },
      });
  }

  private resetJmcDateField(): void {
    resetProjectDateField(
      this.form,
      'jmcDate',
      ADD_JMC_FORM_CONFIG.fields.jmcDate.dateConfig
    );
    queueMicrotask(() => this.changeDetectorRef.detectChanges());
  }

  private loadPoOptions(siteId: string): void {
    this.applyPoOptions([], true);

    const paramData = this.prepareParamDataForPoDetail(siteId);

    this.poService
      .getPoDropdown(paramData)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: response => {
          const poOptionDropdown = this.mapPoRecordToOption(response.records);
          this.applyPoOptions(poOptionDropdown, false);
          this.pickPendingPo(poOptionDropdown);
        },
        error: error => {
          this.logger.error('Failed to load PO dropdown', error);
          this.notificationService.error(
            'Could not load the PO list for this project. Please try again.'
          );
          this.applyPoOptions([], false);
        },
      });
  }

  private prepareParamDataForPoDetail(
    siteId: string
  ): IPoDropdownGetRequestDto {
    return {
      projectName: siteId,
      docType: this.side(),
    };
  }

  private mapPoRecordToOption(
    records: IPoDropdownRecordDto[]
  ): IOptionDropdown<IPoDropdownRecordDto['meta']>[] {
    return records.map(record => ({
      label: record.label,
      value: record.id,
      disabled: !record.eligible,
      disabledReason: record.reason ?? undefined,
      data: record.meta,
    }));
  }

  private applyPoOptions(
    options: IOptionDropdown<IPoDropdownRecordDto['meta']>[],
    loading: boolean
  ): void {
    this.poOptions.set(options);
    const base = this.form.fieldConfigs.poNumber;
    this.form.fieldConfigs.poNumber = {
      ...base,
      selectConfig: {
        ...base.selectConfig,
        optionsDropdown: options,
        loading,
      },
    } as IInputFieldsConfig;

    queueMicrotask(() => this.changeDetectorRef.detectChanges());
  }

  /** "Add PO" under the PO dropdown: the PO opens in a drawer and is picked here once saved. */
  private applyPoCreateSpec(siteId: string): void {
    // Only one drawer opens at a time: no second one from inside it.
    if (this.inDrawer) {
      return;
    }

    this.form.fieldConfigs.poNumber = {
      ...this.form.fieldConfigs.poNumber,
      allowCreate: buildAddPoCreateSpec({
        docContext: this.side(),
        projectName: siteId,
        onPoCreated: poNumber => this.onPoCreated(siteId, poNumber),
      }),
    } as IInputFieldsConfig;
  }

  private onPoCreated(siteId: string, poNumber: string): void {
    // The JMC dialog may have been closed while the PO drawer was open.
    if (this.isDestroyed) {
      return;
    }

    this.pendingPo = { poNumber };
    this.loadPoOptions(siteId);
  }

  /** Opened on a document: its field is hidden, so a message says why it cannot be used. */
  private warnBlockedPreset(options: IOptionDropdown[]): void {
    const message = presetBlockedMessage(options, this.poId());
    if (this.hideKnownFields() && message) {
      this.notificationService.warning(message);
    }
  }

  private pickPendingPo(
    options: IOptionDropdown<IPoDropdownRecordDto['meta']>[]
  ): void {
    const pending = this.pendingPo;
    this.pendingPo = null;
    if (!pending) {
      return;
    }

    const match = options.find(option =>
      pending.id
        ? option.value === pending.id
        : option.data?.poNumber === pending.poNumber
    );
    this.warnBlockedPreset(options);
    if (!match || match.disabled) {
      return;
    }

    const control = this.form.formGroup.get('poNumber');
    control?.setValue(match.value);
    control?.markAsDirty();
    queueMicrotask(() => this.changeDetectorRef.detectChanges());
  }

  onDialogAccept(): void {
    super.onSubmit();
  }

  /** The drawer has no dialog buttons: its own button submits the form. */
  protected onDrawerSubmit(): void {
    if (this.inDrawer) {
      super.onSubmit();
    }
  }

  protected onDrawerCancel(): void {
    this.drawer.close();
  }

  protected override handleSubmit(): void {
    this.executeAddJmcAction();
  }

  private executeAddJmcAction(): void {
    const formData = this.form.getData();
    const isGenerate = this.isSystemGenerated();
    const isNoJmc = Boolean(formData.isNoJmc);
    const file = formData.jmcAttachment as File[] | undefined;

    this.loadingService.show({
      title: isGenerate ? 'Generating JMC' : 'Adding JMC',
      message: isGenerate
        ? "Please wait while we're generating the JMC. This will just take a moment."
        : "Please wait while we're adding the JMC. This will just take a moment.",
    });
    this.form.disable();

    const submit$ = defer(() =>
      !isGenerate && !isNoJmc && file?.length
        ? this.attachmentsService.uploadFinancialDocument(file[0])
        : of<IFinancialFileUploadResponseDto | null>(null)
    ).pipe(
      switchMap(attachmentResponse =>
        this.jmcService.addJmc(
          this.prepareFormData(formData, attachmentResponse)
        )
      )
    );

    submit$
      .pipe(
        finalize(() => {
          this.loadingService.hide();
          this.isSubmitting.set(false);
          this.form.enable();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IAddJmcResponseDto) => {
          this.notificationService.success(response.message);
          this.onSuccess()?.();
          if (this.inDrawer) {
            this.drawer.finish(response.id);
            return;
          }
          this.confirmationDialogService.closeDialog();
        },
        error: error => {
          this.logger.error(
            isGenerate ? 'Failed to generate JMC' : 'Failed to add JMC',
            error
          );
          this.notificationService.error(
            isGenerate
              ? 'Could not generate the JMC. Please try again.'
              : 'Could not add the JMC. Please try again.'
          );
        },
      });
  }

  private prepareFormData(
    formData: IAddJmcUIFormDto,
    attachmentResponse: IFinancialFileUploadResponseDto | null
  ): IAddJmcFormDto {
    const isNoJmc = Boolean(formData.isNoJmc);
    const record = { ...formData };
    delete (record as Record<string, unknown>)['jmcAttachment'];
    delete (record as Record<string, unknown>)['projectName'];
    return {
      ...record,
      jmcNumber: isNoJmc ? null : formData.jmcNumber,
      jmcFileKey: isNoJmc ? null : (attachmentResponse?.fileKey ?? null),
      jmcFileName: isNoJmc ? null : (attachmentResponse?.fileName ?? null),
    };
  }
}
