import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  effect,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { injectAddDocDrawer } from '@features/site-management/doc-management/shared/utils/add-doc-drawer.util';
import { ButtonComponent } from '@shared/components/button/button.component';
import {
  pickCreatedOption,
  presetBlockedMessage,
} from '@features/site-management/doc-management/shared/utils/preset-option.util';
import { buildAddInvoiceCreateSpec } from '@features/site-management/doc-management/sub-features/invoice-management/config/form/add-invoice-create.config';
import { ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';

import { FormBase } from '@shared/base/form.base';
import {
  IDialogActionHandler,
  IInputFieldsConfig,
  IOptionDropdown,
  ITrackedFields,
} from '@shared/types';
import { ConfirmationDialogService } from '@shared/services';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { BookPaymentInvoiceSummaryComponent } from '../book-payment-invoice-summary/book-payment-invoice-summary.component';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { InvoiceService } from '@features/site-management/doc-management/sub-features/invoice-management/services/invoice.service';
import {
  IInvoiceDropdownGetRequestDto,
  IInvoiceDropdownRecordDto,
} from '@features/site-management/doc-management/sub-features/invoice-management/types/invoice.dto';
import { ProjectService } from '@features/site-management/project-management/services/project.service';
import { IProjectOverviewGetResponseDto } from '@features/site-management/project-management/types/project.dto';
import {
  applyProjectDateRangeFromOverview,
  resetProjectDateField,
  setProjectDateFieldLoading,
} from '@features/site-management/project-management/utility/project-overview-date.util';

import { ADD_BOOK_PAYMENT_FORM_CONFIG } from '../../config';
import { BookPaymentService } from '../../services/book-payment.service';
import {
  IAddBookPaymentFormDto,
  IAddBookPaymentResponseDto,
  IAddBookPaymentUIFormDto,
} from '../../types/book-payment.dto';
import {
  BOOK_PAYMENT_FORM_CONTEXT_KEYS,
  IBookPaymentInvoiceDropdownMeta,
  isBookPaymentHoldReasonRequired,
} from '../../utils/book-payment-invoice-meta.util';
import { getMappedValueFromArrayOfObjects } from '@shared/utility';

@Component({
  selector: 'app-add-book-payment',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ButtonComponent,
    InputFieldComponent,
    ReactiveFormsModule,
    BookPaymentInvoiceSummaryComponent,
  ],
  templateUrl: './add-book-payment.component.html',
  styleUrl: './add-book-payment.component.scss',
})
export class AddBookPaymentComponent
  extends FormBase<IAddBookPaymentUIFormDto>
  implements OnInit, IDialogActionHandler
{
  private readonly bookPaymentService = inject(BookPaymentService);
  private readonly invoiceService = inject(InvoiceService);
  private readonly projectService = inject(ProjectService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  private trackedBookPaymentInputs!: ITrackedFields<IAddBookPaymentUIFormDto>;
  private invoiceOptions: IOptionDropdown<IBookPaymentInvoiceDropdownMeta>[] =
    [];

  private readonly formContext: Record<string, unknown> = {
    [BOOK_PAYMENT_FORM_CONTEXT_KEYS.invoiceRemaining]: null,
  };

  protected readonly selectedInvoiceMeta =
    signal<IBookPaymentInvoiceDropdownMeta | null>(null);

  protected readonly showPaymentHoldReason = computed(() => {
    const meta = this.selectedInvoiceMeta();
    const amount = this.trackedBookPaymentInputs?.paymentTotalAmount?.();
    return isBookPaymentHoldReasonRequired(amount, meta?.remaining);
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
  /** The dialog already shows the project and the invoice: the form asks only for the rest. */
  protected readonly hideKnownFields = input(false);
  protected readonly showProjectField = computed(
    () => !this.hideKnownFields() || !this.projectId()
  );
  protected readonly invoiceId = input<string>();
  protected readonly presetPaymentAmount = input<number | null>(null);
  protected readonly presetBookingDateToday = input(false);

  private createdInvoiceId: string | null = null;

  constructor() {
    super();
    effect(() => {
      if (
        this.trackedBookPaymentInputs &&
        this.trackedBookPaymentInputs.projectName
      ) {
        const siteId = this.trackedBookPaymentInputs.projectName();
        if (siteId && typeof siteId === 'string') {
          this.loadProjectDateRange(siteId);
          this.applyInvoiceCreateSpec(siteId);
          this.loadInvoiceOptions(siteId);
          return;
        }

        this.resetBookingDateField();
      }
    });
    effect(() => {
      this.trackedBookPaymentInputs?.invoiceNumber?.();
      this.updateSelectedInvoiceMeta();
    });
    effect(() => {
      this.trackedBookPaymentInputs?.paymentTotalAmount?.();
      this.selectedInvoiceMeta();
      this.refreshPaymentHoldReasonValidators();
    });
  }

  ngOnInit(): void {
    this.form = this.formService.createForm<IAddBookPaymentUIFormDto>(
      ADD_BOOK_PAYMENT_FORM_CONFIG,
      {
        destroyRef: this.destroyRef,
        defaultValues: {
          projectName: this.projectId(),
          ...(this.invoiceId() ? { invoiceNumber: this.invoiceId() } : {}),
          ...this.buildPresetFormValues(),
        },
        context: this.formContext,
      }
    );

    const trackedFields: (keyof IAddBookPaymentUIFormDto)[] = [
      'projectName',
      'invoiceNumber',
      'paymentTotalAmount',
    ];

    this.trackedBookPaymentInputs =
      this.formService.trackMultipleFieldChanges<IAddBookPaymentUIFormDto>(
        this.form.formGroup,
        trackedFields,
        this.destroyRef
      );
  }

  private loadProjectDateRange(projectId: string): void {
    setProjectDateFieldLoading(this.form, 'bookingDate', true);
    queueMicrotask(() => this.changeDetectorRef.detectChanges());

    this.projectService
      .getProjectOverview(projectId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: IProjectOverviewGetResponseDto) => {
          applyProjectDateRangeFromOverview(
            this.form,
            'bookingDate',
            ADD_BOOK_PAYMENT_FORM_CONFIG.fields.bookingDate.dateConfig,
            response
          );
          this.applyPresetFormValues();
          queueMicrotask(() => this.changeDetectorRef.detectChanges());
        },
        error: error => {
          this.logger.error('Failed to load project overview', error);
          this.resetBookingDateField();
        },
      });
  }

  private resetBookingDateField(): void {
    resetProjectDateField(
      this.form,
      'bookingDate',
      ADD_BOOK_PAYMENT_FORM_CONFIG.fields.bookingDate.dateConfig
    );
    queueMicrotask(() => this.changeDetectorRef.detectChanges());
  }

  /** Opened on a document: its field is hidden, so a message says why it cannot be used. */
  private warnBlockedPreset(options: IOptionDropdown[]): void {
    const message = presetBlockedMessage(options, this.invoiceId());
    if (this.hideKnownFields() && message) {
      this.notificationService.warning(message);
    }
  }

  /** "Add …" under the dropdown: opens in a drawer and is picked here once saved. */
  private applyInvoiceCreateSpec(siteId: string): void {
    // Only one drawer opens at a time: no second one from inside it.
    if (this.inDrawer) {
      return;
    }

    this.form.fieldConfigs.invoiceNumber = {
      ...this.form.fieldConfigs.invoiceNumber,
      allowCreate: buildAddInvoiceCreateSpec({
        docContext: this.side(),
        projectName: siteId,
        onCreated: id => this.onInvoiceCreated(siteId, id),
      }),
    } as IInputFieldsConfig;
  }

  private onInvoiceCreated(siteId: string, id: string): void {
    // The dialog may have been closed while the drawer was open.
    if (this.destroyRef.destroyed) {
      return;
    }

    this.createdInvoiceId = id;
    this.loadInvoiceOptions(siteId);
  }

  private pickCreatedInvoice(options: IOptionDropdown[]): void {
    const createdId = this.createdInvoiceId;
    this.createdInvoiceId = null;
    if (!createdId) {
      return;
    }

    const message = pickCreatedOption(
      this.form.formGroup.get('invoiceNumber'),
      options,
      createdId
    );
    if (message) {
      this.notificationService.warning(message);
    }
  }

  private loadInvoiceOptions(siteId: string): void {
    this.invoiceOptions = [];
    this.selectedInvoiceMeta.set(null);
    this.form?.patch({ invoiceNumber: undefined });
    this.applyInvoiceOptions([], true);

    const paramData = this.prepareParamDataForInvoiceDropdown(siteId);

    this.invoiceService
      .getInvoiceDropdown(paramData)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: response => {
          const opts = this.mapInvoiceRecordToOption(response.records);
          this.invoiceOptions = opts;
          this.applyInvoiceOptions(opts, false);
          this.applyPresetFormValues(opts);
          this.warnBlockedPreset(opts);
          this.pickCreatedInvoice(opts);
          this.updateSelectedInvoiceMeta();
        },
        error: error => {
          this.logger.error('Failed to load invoice dropdown', error);
          this.notificationService.error(
            'Could not load invoices for this project. Please try again.'
          );
          this.applyInvoiceOptions([], false);
        },
      });
  }

  private prepareParamDataForInvoiceDropdown(
    siteId: string
  ): IInvoiceDropdownGetRequestDto {
    return {
      projectName: siteId,
      docType: this.side(),
      forDocument: 'book-payment',
    };
  }

  private mapInvoiceRecordToOption(
    records: IInvoiceDropdownRecordDto[]
  ): IOptionDropdown<IBookPaymentInvoiceDropdownMeta>[] {
    return records.map(record => ({
      label: record.label,
      value: record.id,
      disabled: !record.eligible,
      disabledReason: record.reason ?? undefined,
      data: record.meta,
    }));
  }

  private applyInvoiceOptions(
    options: IOptionDropdown[],
    loading: boolean
  ): void {
    const base = this.form.fieldConfigs.invoiceNumber;
    this.form.fieldConfigs.invoiceNumber = {
      ...base,
      selectConfig: {
        ...base.selectConfig,
        optionsDropdown: options,
        loading,
      },
    } as IInputFieldsConfig;

    queueMicrotask(() => this.changeDetectorRef.detectChanges());
  }

  private buildPresetFormValues(): Partial<IAddBookPaymentUIFormDto> {
    const values: Partial<IAddBookPaymentUIFormDto> = {};
    const presetAmount = this.presetPaymentAmount();

    if (this.presetBookingDateToday()) {
      values.bookingDate = new Date();
    }

    if (presetAmount !== null && presetAmount > 0) {
      values.paymentTotalAmount = presetAmount;
    }

    return values;
  }

  private applyPresetFormValues(
    invoiceOptions: IOptionDropdown<IBookPaymentInvoiceDropdownMeta>[] = []
  ): void {
    const presetValues = this.buildPresetFormValues();
    const presetInvoiceId = this.invoiceId();

    if (presetInvoiceId) {
      const hasEligibleInvoice = invoiceOptions.some(
        option => option.value === presetInvoiceId && !option.disabled
      );

      if (hasEligibleInvoice || invoiceOptions.length === 0) {
        presetValues.invoiceNumber = presetInvoiceId;
      }
    }

    if (Object.keys(presetValues).length === 0) {
      return;
    }

    this.form.patch(presetValues);
    this.refreshPaymentHoldReasonValidators();
  }

  private updateSelectedInvoiceMeta(): void {
    const tracked = this.trackedBookPaymentInputs;
    if (!tracked) {
      return;
    }

    const invoiceId = tracked.getValues().invoiceNumber;
    if (typeof invoiceId === 'string' && invoiceId.length > 0) {
      const matched = getMappedValueFromArrayOfObjects(
        this.invoiceOptions,
        invoiceId,
        'value',
        'data'
      ) as IBookPaymentInvoiceDropdownMeta | undefined;
      this.selectedInvoiceMeta.set(matched ?? null);
      this.syncInvoiceRemainingContext(matched?.remaining);
      return;
    }

    this.selectedInvoiceMeta.set(null);
    this.syncInvoiceRemainingContext(undefined);
  }

  private syncInvoiceRemainingContext(remaining: number | undefined): void {
    this.formContext[BOOK_PAYMENT_FORM_CONTEXT_KEYS.invoiceRemaining] =
      remaining ?? null;
    this.refreshPaymentHoldReasonValidators();
  }

  private refreshPaymentHoldReasonValidators(): void {
    if (!this.form?.formGroup) {
      return;
    }

    this.formService.refreshConditionalValidators(
      this.form.formGroup,
      this.form.fieldConfigs,
      this.formContext
    );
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
    const formData = this.prepareFormData();
    this.executeAddBookPaymentAction(formData);
  }

  private executeAddBookPaymentAction(formData: IAddBookPaymentFormDto): void {
    this.loadingService.show({
      title: 'Adding book payment',
      message:
        "Please wait while we're adding the book payment. This will just take a moment.",
    });
    this.form.disable();

    this.bookPaymentService
      .addBookPayment(formData)
      .pipe(
        finalize(() => {
          this.loadingService.hide();
          this.isSubmitting.set(false);
          this.form.enable();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IAddBookPaymentResponseDto) => {
          this.notificationService.success(response.message);
          this.onSuccess()?.();
          if (this.inDrawer) {
            this.drawer.finish(this.form.getFieldData('invoiceNumber'));
            return;
          }
          this.confirmationDialogService.closeDialog();
        },
        error: error => {
          this.logger.error('Failed to add book payment', error);
          this.notificationService.error(
            'Could not add book payment. Please try again.'
          );
        },
      });
  }

  private prepareFormData(): IAddBookPaymentFormDto {
    const formData = this.form.getData();
    const record = { ...formData };
    delete (record as Record<string, unknown>)['projectName'];
    return record;
  }
}
