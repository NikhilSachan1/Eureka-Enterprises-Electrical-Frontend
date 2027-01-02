import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  effect,
  inject,
  input,
  Injector,
  OnInit,
  computed,
} from '@angular/core';
import { buildAddInvoiceCreateSpec } from '@features/site-management/doc-management/sub-features/invoice-management/config/form/add-invoice-create.config';
import { buildAddBookPaymentCreateSpec } from '@features/site-management/doc-management/sub-features/book-payment-management/config/form/add-book-payment-create.config';
import { ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { defer, finalize, mergeMap, of } from 'rxjs';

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
import {
  pickCreatedOption,
  presetBlockedMessage,
  selectPresetOption,
} from '@features/site-management/doc-management/shared/utils/preset-option.util';
import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import { InvoiceService } from '@features/site-management/doc-management/sub-features/invoice-management/services/invoice.service';
import {
  IInvoiceDropdownGetRequestDto,
  IInvoiceDropdownRecordDto,
} from '@features/site-management/doc-management/sub-features/invoice-management/types/invoice.dto';
import { BookPaymentService } from '@features/site-management/doc-management/sub-features/book-payment-management/services/book-payment.service';
import { IBookPaymentDropdownRecordDto } from '@features/site-management/doc-management/sub-features/book-payment-management/types/book-payment.dto';

import { ADD_BANK_TRANSFER_FORM_CONFIG } from '../../config';
import { BOOK_PAYMENT_BY_INVOICE_DEPENDENCY } from '../../config/form/add-bank-transfer.config';
import { IBookPaymentOptionData } from '../../types/bank-transfer.interface';
import { EPaymentTypeFilter } from '@features/site-management/doc-management/shared/config/payment-filter.config';
import { EPaymentRecordMode } from '@features/centralized-payment-management/payment-sheet-management/types/payment-sheet.enum';
import { DirectPaymentWarningComponent } from '@features/centralized-payment-management/shared/components/direct-payment-warning/direct-payment-warning.component';
import { IPaymentRecordModeState } from '@features/centralized-payment-management/payment-sheet-management/types/payment-sheet.interface';
import { bindPaymentRecordMode } from '@features/centralized-payment-management/payment-sheet-management/utils/payment-record-mode.util';
import { AppConfigurationService } from '@shared/services/app-configuration/app-configuration.service';
import {
  DEFAULT_PAYMENT_RECORD_MODE,
  PAYMENT_RECORD_MODE_CONFIG_VALUE,
} from '@features/centralized-payment-management/payment-sheet-management/config/form/payment-record-mode.config';
import { BankTransferService } from '../../services/bank-transfer.service';
import {
  IAddBankTransferFormDto,
  IAddBankTransferResponseDto,
  IAddBankTransferUIFormDto,
} from '../../types/bank-transfer.dto';
import { getMappedValueFromArrayOfObjects } from '@shared/utility';
import { ProjectService } from '@features/site-management/project-management/services/project.service';
import { IProjectOverviewGetResponseDto } from '@features/site-management/project-management/types/project.dto';
import {
  applyProjectDateRangeFromOverview,
  resetProjectDateField,
  setProjectDateFieldLoading,
} from '@features/site-management/project-management/utility/project-overview-date.util';

@Component({
  selector: 'app-add-bank-transfer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    InputFieldComponent,
    ReactiveFormsModule,
    DirectPaymentWarningComponent,
  ],
  templateUrl: './add-bank-transfer.component.html',
  styleUrl: './add-bank-transfer.component.scss',
})
export class AddBankTransferComponent
  extends FormBase<IAddBankTransferUIFormDto>
  implements OnInit, IDialogActionHandler
{
  private readonly bankTransferService = inject(BankTransferService);
  private readonly invoiceService = inject(InvoiceService);
  private readonly bookPaymentService = inject(BookPaymentService);
  private readonly projectService = inject(ProjectService);
  private readonly attachmentsService = inject(AttachmentsService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly injector = inject(Injector);
  private readonly appConfigurationService = inject(AppConfigurationService);
  protected recordMode?: IPaymentRecordModeState;

  private trackedBankTransferInputs!: ITrackedFields<IAddBankTransferUIFormDto>;

  protected readonly EDocContext = EDocContext;

  protected readonly onSuccess = input.required<() => void>();
  protected readonly docContext = input.required<EDocContext>();
  protected readonly projectName = input<string>();
  /** The dialog already shows the project and the invoice: the form asks only for the rest. */
  protected readonly hideKnownFields = input(false);
  protected readonly showProjectField = computed(
    () => !this.hideKnownFields() || !this.projectName()
  );
  /** Picks this invoice once the project's invoices load (the bills list opens the form on one). */
  protected readonly invoiceId = input<string>();
  /** Sales: the received amount to start with (the invoice balance). */
  protected readonly presetTransferAmount = input<number | null>(null);
  /** Vendor: the payment type to start with (the bills list opens the form on an advance). */
  protected readonly presetPaymentType = input<EPaymentTypeFilter>();
  /** Vendor: picks this advance's booking once the project's advance bookings load. */
  protected readonly presetAdvanceNumber = input<string | null>();
  private presetInvoicePending = true;
  private presetAdvancePending = true;

  protected transferAmount: number | null = null;
  private bookPaymentOptions: IOptionDropdown<IBookPaymentOptionData>[] = [];

  private createdInvoiceId: string | null = null;

  constructor() {
    super();
    effect(() => {
      if (
        this.trackedBankTransferInputs &&
        this.trackedBankTransferInputs.projectName
      ) {
        const siteId = this.trackedBankTransferInputs.projectName();
        if (siteId && typeof siteId === 'string') {
          this.loadProjectDateRange(siteId);
          this.applyInvoiceCreateSpec(siteId);
          this.loadInvoiceOptions(siteId);
          return;
        }

        this.resetTransferDateField();
      }
    });
    effect(() => {
      if (
        this.trackedBankTransferInputs &&
        this.trackedBankTransferInputs.invoiceNumber
      ) {
        if (this.docContext() !== EDocContext.PURCHASE) {
          return;
        }
        const raw = this.trackedBankTransferInputs.invoiceNumber();
        // Advance / GST release list by project (effect below); the invoice is cleared for them.
        if (this.selectedPaymentType() !== EPaymentTypeFilter.INVOICE) {
          return;
        }
        this.loadBookPaymentOptions(
          typeof raw === 'string' && raw.length > 0 ? raw : null
        );
      }
    });

    // Advance / GST release: no invoice step — list the project's bookings of that type.
    effect(() => {
      if (
        !this.trackedBankTransferInputs?.paymentType ||
        this.docContext() !== EDocContext.PURCHASE
      ) {
        return;
      }
      const paymentType = this.selectedPaymentType();
      const siteId = this.trackedBankTransferInputs.projectName?.();
      this.applyBookPaymentDependency(paymentType);
      if (paymentType === EPaymentTypeFilter.INVOICE) {
        return;
      }
      this.form.formGroup.get('bookPaymentNumber')?.setValue(null);
      this.loadBookPaymentOptionsByType(
        typeof siteId === 'string' && siteId.length > 0 ? siteId : null,
        paymentType
      );
    });

    effect(() => {
      if (
        this.trackedBankTransferInputs &&
        this.trackedBankTransferInputs.bookPaymentNumber
      ) {
        const selectedId = this.trackedBankTransferInputs.bookPaymentNumber();
        if (typeof selectedId === 'string' && selectedId.length > 0) {
          const matched = getMappedValueFromArrayOfObjects(
            this.bookPaymentOptions,
            selectedId,
            'value',
            'data'
          ) as IBookPaymentOptionData | undefined;
          // The transfer must equal total − hold; the backend rejects anything else.
          this.transferAmount =
            matched?.expectedTransferAmount ??
            matched?.paymentTotalAmount ??
            null;
        } else {
          this.transferAmount = null;
        }
      }
    });
  }

  ngOnInit(): void {
    this.form = this.formService.createForm<IAddBankTransferUIFormDto>(
      ADD_BANK_TRANSFER_FORM_CONFIG,
      {
        destroyRef: this.destroyRef,
        defaultValues: {
          projectName: this.projectName(),
          paymentType:
            this.docContext() === EDocContext.PURCHASE
              ? (this.presetPaymentType() ?? EPaymentTypeFilter.INVOICE)
              : null,
          recordMode:
            this.docContext() === EDocContext.PURCHASE
              ? DEFAULT_PAYMENT_RECORD_MODE
              : null,
          invoiceNumber: null,
          bookPaymentNumber: null,
          remarks: null,
          ...this.buildPresetTransferAmount(),
        },
        context: { docContext: this.docContext() },
      }
    );

    if (this.docContext() === EDocContext.SALES) {
      this.form.fieldConfigs.transferDate = {
        ...this.form.fieldConfigs.transferDate,
        label: 'Received Date',
      };
      this.form.fieldConfigs.transferAmount = {
        ...this.form.fieldConfigs.transferAmount,
        label: 'Received Amount',
      };
      this.form.fieldConfigs.paidFromAccount = {
        ...this.form.fieldConfigs.paidFromAccount,
        label: 'Bank Received Account',
      };
      this.form.fieldConfigs.proofAttachment = {
        ...this.form.fieldConfigs.proofAttachment,
        label: 'Proof of receipt',
      };
    } else {
      this.form.fieldConfigs.paidFromAccount = {
        ...this.form.fieldConfigs.paidFromAccount,
        label: 'Bank Transfer Account',
      };
    }

    const trackedFields: (keyof IAddBankTransferUIFormDto)[] =
      this.docContext() === EDocContext.SALES
        ? ['projectName', 'invoiceNumber', 'transferAmount']
        : [
            'projectName',
            'paymentType',
            'invoiceNumber',
            'bookPaymentNumber',
            'recordMode',
          ];

    this.trackedBankTransferInputs =
      this.formService.trackMultipleFieldChanges<IAddBankTransferUIFormDto>(
        this.form.formGroup,
        trackedFields,
        this.destroyRef
      );

    // Vendor transfer only: `payments.record_modes` decides the dropdown and the default.
    const trackedRecordMode = this.trackedBankTransferInputs.recordMode;
    if (this.docContext() === EDocContext.PURCHASE && trackedRecordMode) {
      this.recordMode = bindPaymentRecordMode({
        formGroup: this.form.formGroup,
        configMode: this.appConfigurationService.configurationValue(
          PAYMENT_RECORD_MODE_CONFIG_VALUE
        ),
        currentValue: trackedRecordMode,
        injector: this.injector,
      });
    }
  }

  private loadProjectDateRange(projectId: string): void {
    setProjectDateFieldLoading(this.form, 'transferDate', true);
    queueMicrotask(() => this.changeDetectorRef.detectChanges());

    this.projectService
      .getProjectOverview(projectId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: IProjectOverviewGetResponseDto) => {
          applyProjectDateRangeFromOverview(
            this.form,
            'transferDate',
            ADD_BANK_TRANSFER_FORM_CONFIG.fields.transferDate.dateConfig,
            response
          );
          queueMicrotask(() => this.changeDetectorRef.detectChanges());
        },
        error: error => {
          this.logger.error('Failed to load project overview', error);
          this.resetTransferDateField();
        },
      });
  }

  private resetTransferDateField(): void {
    resetProjectDateField(
      this.form,
      'transferDate',
      ADD_BANK_TRANSFER_FORM_CONFIG.fields.transferDate.dateConfig
    );
    queueMicrotask(() => this.changeDetectorRef.detectChanges());
  }

  /** "Add …" under the dropdown: opens in a drawer and is picked here once saved. */
  private applyInvoiceCreateSpec(siteId: string): void {
    const drawerData = {
      docContext: this.docContext(),
      projectName: siteId,
      onCreated: (id: string): void => this.onInvoiceCreated(siteId, id),
    };
    // Vendor: an invoice can be paid only once it is booked, so the booking is what is missing.
    const isPurchase = this.docContext() === EDocContext.PURCHASE;
    const allowCreate = isPurchase
      ? buildAddBookPaymentCreateSpec(drawerData)
      : buildAddInvoiceCreateSpec(drawerData);
    this.form.fieldConfigs.invoiceNumber = {
      ...this.form.fieldConfigs.invoiceNumber,
      allowCreate,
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

    const wasPicked = this.form.getFieldData('invoiceNumber') === createdId;
    const message = pickCreatedOption(
      this.form.formGroup.get('invoiceNumber'),
      options,
      createdId
    );
    // Already on this invoice: picking it again reloads nothing, so its new booking is fetched here.
    if (wasPicked && this.docContext() === EDocContext.PURCHASE) {
      this.loadBookPaymentOptions(createdId);
    }
    if (message) {
      this.notificationService.warning(message);
    }
  }

  private loadInvoiceOptions(siteId: string): void {
    this.applySelectOptions('invoiceNumber', [], true);

    const paramData = this.prepareParamDataForInvoiceDropdown(siteId);

    this.invoiceService
      .getInvoiceDropdown(paramData)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: response => {
          const opts = this.mapInvoiceRecordToOption(response.records);
          this.applySelectOptions('invoiceNumber', opts, false);
          this.pickPresetInvoice(opts);
          this.pickCreatedInvoice(opts);
        },
        error: error => {
          this.logger.error('Failed to load invoice dropdown', error);
          this.notificationService.error(
            'Could not load invoices for this project. Please try again.'
          );
          this.applySelectOptions('invoiceNumber', [], false);
        },
      });
  }

  /** The first invoice load picks the preset invoice; later loads (another project) do not. */
  private pickPresetInvoice(options: IOptionDropdown[]): void {
    if (!this.presetInvoicePending) {
      return;
    }
    this.presetInvoicePending = false;
    selectPresetOption(
      this.form.formGroup.get('invoiceNumber'),
      options,
      this.invoiceId()
    );
    this.warnBlockedPreset(options);
  }

  /** Opened on a document: its field is hidden, so a message says why it cannot be used. */
  private warnBlockedPreset(options: IOptionDropdown[]): void {
    const message = presetBlockedMessage(options, this.invoiceId());
    if (this.hideKnownFields() && this.invoiceId() && message) {
      this.notificationService.warning(message);
    }
  }

  /** The preset advance's booking waiting for its transfer, on the first load only. */
  private pickPresetAdvanceBooking(
    records: IBookPaymentDropdownRecordDto[],
    options: IOptionDropdown[]
  ): void {
    const advanceNumber = this.presetAdvanceNumber();
    if (!this.presetAdvancePending || !advanceNumber) {
      return;
    }
    this.presetAdvancePending = false;
    const booking = records.find(
      record => record.eligible && record.meta.advanceNumber === advanceNumber
    );
    selectPresetOption(
      this.form.formGroup.get('bookPaymentNumber'),
      options,
      booking?.id
    );
  }

  private buildPresetTransferAmount(): Partial<IAddBankTransferUIFormDto> {
    const amount = this.presetTransferAmount();
    // A vendor transfer takes its amount from the booking it pays.
    if (this.docContext() !== EDocContext.SALES || !amount || amount <= 0) {
      return {};
    }
    return { transferAmount: amount };
  }

  private loadBookPaymentOptions(invoiceId: string | null | undefined): void {
    this.bookPaymentOptions = [];
    this.transferAmount = null;
    if (!invoiceId || typeof invoiceId !== 'string') {
      this.applySelectOptions('bookPaymentNumber', [], false);
      return;
    }
    this.applySelectOptions('bookPaymentNumber', [], true);

    this.bookPaymentService
      .getBookPaymentDropdown({
        invoiceNumber: invoiceId,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: response => {
          const opts = this.mapBookPaymentRecordToOption(response.records);
          this.bookPaymentOptions = opts;
          this.applySelectOptions('bookPaymentNumber', opts, false);
        },
        error: error => {
          this.logger.error('Failed to load book payment dropdown', error);
          this.notificationService.error(
            'Could not load book payments for this invoice. Please try again.'
          );
          this.applySelectOptions('bookPaymentNumber', [], false);
        },
      });
  }

  /** Advance / GST release bookings of a project (they have no invoice step to filter by). */
  private loadBookPaymentOptionsByType(
    siteId: string | null,
    paymentType: EPaymentTypeFilter.ADVANCE | EPaymentTypeFilter.GST
  ): void {
    this.bookPaymentOptions = [];
    this.transferAmount = null;
    if (!siteId) {
      this.applySelectOptions('bookPaymentNumber', [], false);
      return;
    }
    this.applySelectOptions('bookPaymentNumber', [], true);

    this.bookPaymentService
      .getBookPaymentDropdown({ projectName: siteId, paymentType })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: response => {
          // Ignore a late reply after the user switched type or project.
          if (
            this.selectedPaymentType() !== paymentType ||
            this.form.getFieldData('projectName') !== siteId
          ) {
            return;
          }
          const opts = this.mapBookPaymentRecordToOption(response.records);
          this.bookPaymentOptions = opts;
          this.applySelectOptions('bookPaymentNumber', opts, false);
          this.pickPresetAdvanceBooking(response.records, opts);
        },
        error: error => {
          this.logger.error('Failed to load book payment dropdown', error);
          this.notificationService.error(
            'Could not load book payments for this project. Please try again.'
          );
          this.applySelectOptions('bookPaymentNumber', [], false);
        },
      });
  }

  /** Book Payment waits for the invoice only on an invoice payment. */
  private applyBookPaymentDependency(paymentType: EPaymentTypeFilter): void {
    const base = this.form.fieldConfigs.bookPaymentNumber;
    const dependentDropdown =
      paymentType === EPaymentTypeFilter.INVOICE
        ? BOOK_PAYMENT_BY_INVOICE_DEPENDENCY
        : undefined;
    if (base.selectConfig?.dependentDropdown === dependentDropdown) {
      return;
    }
    this.form.fieldConfigs.bookPaymentNumber = {
      ...base,
      selectConfig: { ...base.selectConfig, dependentDropdown },
    } as IInputFieldsConfig;
    queueMicrotask(() => this.changeDetectorRef.detectChanges());
  }

  private selectedPaymentType(): EPaymentTypeFilter {
    const value = this.trackedBankTransferInputs?.paymentType?.();
    return (value as EPaymentTypeFilter | null) ?? EPaymentTypeFilter.INVOICE;
  }

  /** Sales always picks an invoice; a vendor transfer only for an invoice payment. */
  /** Vendor transfer with Direct selected — the template warns that no payment sheet is created. */
  protected isDirectEntry(): boolean {
    return this.recordMode?.current() === EPaymentRecordMode.DIRECT;
  }

  protected showInvoiceField(): boolean {
    return (
      this.showProjectField() &&
      (this.docContext() === EDocContext.SALES ||
        this.selectedPaymentType() === EPaymentTypeFilter.INVOICE)
    );
  }

  private prepareParamDataForInvoiceDropdown(
    siteId: string
  ): IInvoiceDropdownGetRequestDto {
    return {
      projectName: siteId,
      docType: this.docContext(),
      forDocument: 'bank-transfer',
    };
  }

  private mapInvoiceRecordToOption(
    records: IInvoiceDropdownRecordDto[]
  ): IOptionDropdown[] {
    return records.map(record => ({
      label: record.label,
      value: record.id,
      disabled: !record.eligible,
      disabledReason: record.reason ?? undefined,
    }));
  }

  private mapBookPaymentRecordToOption(
    records: IBookPaymentDropdownRecordDto[]
  ): IOptionDropdown<IBookPaymentOptionData>[] {
    return records.map(record => ({
      label: record.label,
      value: record.id,
      disabled: !record.eligible,
      disabledReason: record.reason ?? undefined,
      data: {
        paymentTotalAmount: record.meta.paymentTotalAmount,
        expectedTransferAmount: record.meta.expectedTransferAmount,
      },
    }));
  }

  private applySelectOptions(
    field: 'invoiceNumber' | 'bookPaymentNumber',
    options: IOptionDropdown[],
    loading: boolean
  ): void {
    const base = this.form.fieldConfigs[field];
    this.form.fieldConfigs[field] = {
      ...base,
      selectConfig: {
        ...base.selectConfig,
        optionsDropdown: options,
        loading,
      },
    } as IInputFieldsConfig;

    queueMicrotask(() => this.changeDetectorRef.detectChanges());
  }

  onDialogAccept(): void {
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    this.executeAddBankTransferAction();
  }

  private executeAddBankTransferAction(): void {
    const isSales = this.docContext() === EDocContext.SALES;
    const file = this.form.getFieldData('proofAttachment') as
      | File[]
      | undefined;

    this.loadingService.show({
      title: isSales ? 'Adding bank received' : 'Adding bank transfer',
      message: isSales
        ? "Please wait while we're recording the bank receipt. This will just take a moment."
        : "Please wait while we're recording the bank transfer. This will just take a moment.",
    });
    // Read before disabling. Disabling runs the conditional validators (invoice depends on payment
    // type), which leave the group's own status enabled while every control is disabled — after
    // that `getData()` (enabled controls only) comes back empty.
    const formData = this.form.getData();
    this.form.disable();

    defer(() =>
      file?.length
        ? this.attachmentsService.uploadFinancialDocument(file[0])
        : of<IFinancialFileUploadResponseDto | null>(null)
    )
      .pipe(
        mergeMap((attachmentResponse: IFinancialFileUploadResponseDto | null) =>
          this.bankTransferService.addBankTransfer(
            this.prepareFormData(formData, attachmentResponse ?? undefined)
          )
        ),
        finalize(() => {
          this.loadingService.hide();
          this.isSubmitting.set(false);
          this.form.enable();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IAddBankTransferResponseDto) => {
          this.notifyAddResult(response, !isSales && !this.isDirectEntry());
          this.onSuccess()();
          this.confirmationDialogService.closeDialog();
        },
        error: (error: unknown) => {
          this.logger.error('Failed to add bank transfer', error);
          this.notificationService.error(
            isSales
              ? 'Could not add bank received. Please try again.'
              : 'Could not add bank transfer. Please try again.'
          );
        },
      });
  }

  /**
   * A vendor transfer always goes through; if its payment sheet could not be written that is a
   * warning, not a failure (retrying would pay twice).
   */
  private notifyAddResult(
    response: IAddBankTransferResponseDto,
    expectsPaymentSheet: boolean
  ): void {
    const sheetNumber = response.paymentSheet?.sheetNumber;
    if (sheetNumber) {
      this.notificationService.success(
        `Bank transfer recorded. Payment sheet ${sheetNumber} created.`
      );
      return;
    }
    if (!expectsPaymentSheet) {
      this.notificationService.success(response.message);
      return;
    }
    this.notificationService.warning(response.message);
  }

  private prepareFormData(
    formData: IAddBankTransferUIFormDto,
    attachmentResponse?: IFinancialFileUploadResponseDto | null
  ): IAddBankTransferFormDto {
    const record = { ...formData };
    delete (record as Record<string, unknown>)['projectName'];
    delete (record as Record<string, unknown>)['proofAttachment'];
    delete (record as Record<string, unknown>)['paymentType'];
    return {
      ...record,
      // A hidden dropdown (config allows one mode) still sends that mode; SALE never has one.
      recordMode: this.recordMode?.current() ?? record.recordMode,
      partyType: this.docContext(),
      transferProofFileKey: attachmentResponse?.fileKey ?? null,
      transferProofFileName: attachmentResponse?.fileName ?? null,
      transferAmount:
        EDocContext.PURCHASE === this.docContext()
          ? this.transferAmount
          : record.transferAmount,
    };
  }
}
