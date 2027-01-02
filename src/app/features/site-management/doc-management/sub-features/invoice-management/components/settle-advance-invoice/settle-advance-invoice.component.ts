import { EDocContext } from '@features/site-management/doc-management/types/doc.enum';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  effect,
  inject,
  input,
  OnInit,
  signal,
  untracked,
} from '@angular/core';
import { ReactiveFormsModule, Validators } from '@angular/forms';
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
import { FORM_VALIDATION_MESSAGES } from '@shared/constants';
import { getMappedValueFromArrayOfObjects } from '@shared/utility';
import {
  BookPaymentInvoiceSummaryComponent,
  type IDocMetricSummaryRow,
} from '@features/site-management/doc-management/sub-features/book-payment-management/components/book-payment-invoice-summary/book-payment-invoice-summary.component';
import { AdvancePaymentService } from '@features/site-management/doc-management/sub-features/advance-payment-management/services/advance-payment.service';
import {
  IAdvancePaymentDropdownGetResponseDto,
  IAdvancePaymentDropdownRecordDto,
} from '@features/site-management/doc-management/sub-features/advance-payment-management/types/advance-payment.dto';
import { parseAdvancePaymentAmount } from '@features/site-management/doc-management/sub-features/advance-payment-management/utils/advance-payment-table-row.util';
import { selectPresetOption } from '@features/site-management/doc-management/shared/utils/preset-option.util';
import { SETTLE_ADVANCE_INVOICE_FORM_CONFIG } from '../../config/form/settle-advance-invoice.config';
import { InvoiceService } from '../../services/invoice.service';
import {
  IInvoiceGetBaseResponseDto,
  ISettleAdvanceInvoiceFormDto,
  ISettleAdvanceInvoiceResponseDto,
  ISettleAdvanceInvoiceUIFormDto,
} from '../../types/invoice.dto';

@Component({
  selector: 'app-settle-advance-invoice',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    InputFieldComponent,
    ReactiveFormsModule,
    BookPaymentInvoiceSummaryComponent,
  ],
  templateUrl: './settle-advance-invoice.component.html',
})
export class SettleAdvanceInvoiceComponent
  extends FormBase<ISettleAdvanceInvoiceUIFormDto>
  implements OnInit, IDialogActionHandler
{
  private readonly invoiceService = inject(InvoiceService);
  private readonly advancePaymentService = inject(AdvancePaymentService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  /** The invoice being settled; empty when opened from an advance (see `invoiceOptions`). */
  protected readonly selectedRecord =
    input.required<Pick<IInvoiceGetBaseResponseDto, 'id'>[]>();
  protected readonly onSuccess = input.required<() => void>();

  /** Opened from an advance: the invoices of its PO to pick from. */
  protected readonly invoiceOptions = input<IOptionDropdown[]>([]);
  /** Picks this advance once the invoice's advances load. */
  protected readonly presetAdvanceId = input<string>();

  private trackedSettleInputs?: ITrackedFields<ISettleAdvanceInvoiceUIFormDto>;
  private advanceOptions: IOptionDropdown<
    IAdvancePaymentDropdownRecordDto['meta']
  >[] = [];

  protected readonly selectedAdvanceMeta = signal<
    IAdvancePaymentDropdownRecordDto['meta'] | null
  >(null);

  /** Opened from an advance, its own field shows only when the invoice cannot take it (with the reason). */
  protected readonly showAdvanceField = signal(true);

  constructor() {
    super();
    effect(() => {
      this.trackedSettleInputs?.advanceNumber?.();
      this.updateSelectedAdvanceMeta();
    });
    // The invoice decides which advances fit and how much of them it can take.
    effect(() => {
      const invoiceId = this.trackedSettleInputs?.invoiceNumber?.();
      untracked(() =>
        this.loadAdvanceOptions(
          typeof invoiceId === 'string' && invoiceId ? invoiceId : null
        )
      );
    });
  }

  ngOnInit(): void {
    const invoices = this.invoiceOptions();
    this.showAdvanceField.set(!invoices.length);
    const eligible = invoices.filter(option => !option.disabled);
    const invoiceId =
      this.selectedRecord()[0]?.id ??
      (eligible.length === 1 ? eligible[0].value : null);
    if (!invoiceId && !invoices.length) {
      this.notificationService.error(
        FORM_VALIDATION_MESSAGES.SOMETHING_WENT_WRONG
      );
      this.logger.error(
        'Selected record is required to settle advance but was not provided'
      );
      return;
    }

    this.form = this.formService.createForm<ISettleAdvanceInvoiceUIFormDto>(
      SETTLE_ADVANCE_INVOICE_FORM_CONFIG,
      {
        destroyRef: this.destroyRef,
        defaultValues: { invoiceNumber: invoiceId },
      }
    );
    const invoiceField = this.form.fieldConfigs.invoiceNumber;
    this.form.fieldConfigs.invoiceNumber = {
      ...invoiceField,
      selectConfig: {
        ...invoiceField.selectConfig,
        optionsDropdown: invoices,
      },
    } as IInputFieldsConfig;

    this.trackedSettleInputs =
      this.formService.trackMultipleFieldChanges<ISettleAdvanceInvoiceUIFormDto>(
        this.form.formGroup,
        ['invoiceNumber', 'advanceNumber'],
        this.destroyRef
      );
  }

  protected advanceSummaryRows(
    meta: IAdvancePaymentDropdownRecordDto['meta']
  ): IDocMetricSummaryRow[] {
    return [
      {
        title: 'Advance',
        items: [
          { label: 'Amount', value: meta.amount ?? 0, tone: 'booked' },
          {
            // Vendor advance: paid to the vendor. Contractor advance: received from the contractor.
            label:
              meta.partyType === EDocContext.SALES
                ? 'Received from contractor'
                : 'Paid to vendor',
            value: meta.paidAmount ?? 0,
            tone: 'paid',
          },
          { label: 'Settled', value: meta.settledAmount ?? 0, tone: 'paid' },
          {
            label: 'Balance',
            value: meta.balanceAmount ?? 0,
            tone: 'remaining',
          },
          {
            label: 'Max this invoice',
            value: meta.maxSettleableAmount ?? 0,
            tone: 'total',
          },
        ],
      },
    ];
  }

  private loadAdvanceOptions(invoiceId: string | null): void {
    if (!this.form) {
      return;
    }
    // Another invoice has another limit: start again from its own advances.
    this.advanceOptions = [];
    this.form.formGroup.patchValue({ advanceNumber: null, amount: null });
    if (!invoiceId) {
      this.applyAdvanceOptions([], false);
      return;
    }
    this.applyAdvanceOptions([], true);

    this.advancePaymentService
      .getAdvancePaymentDropdown({ invoiceId })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: IAdvancePaymentDropdownGetResponseDto) => {
          // Ignore a late reply after another invoice was picked.
          if (this.form.getFieldData('invoiceNumber') !== invoiceId) {
            return;
          }
          this.advanceOptions = this.mapAdvanceRecordToOption(response.records);
          this.applyAdvanceOptions(this.advanceOptions, false);
          const picked = selectPresetOption(
            this.form.formGroup.get('advanceNumber'),
            this.advanceOptions,
            this.presetAdvanceId()
          );
          this.showAdvanceField.set(!this.invoiceOptions().length || !picked);
          this.updateSelectedAdvanceMeta();
        },
        error: error => {
          this.logger.error('Failed to load advance dropdown', error);
          this.applyAdvanceOptions([], false);
        },
      });
  }

  private mapAdvanceRecordToOption(
    records: IAdvancePaymentDropdownRecordDto[]
  ): IOptionDropdown<IAdvancePaymentDropdownRecordDto['meta']>[] {
    return records.map(record => ({
      label: record.label,
      value: record.id,
      disabled: !record.eligible,
      disabledReason: record.reason ?? undefined,
      data: record.meta,
    }));
  }

  private applyAdvanceOptions(
    options: IOptionDropdown[],
    loading: boolean
  ): void {
    if (!this.form) {
      return;
    }

    const base = this.form.fieldConfigs.advanceNumber;
    this.form.fieldConfigs.advanceNumber = {
      ...base,
      selectConfig: {
        ...base.selectConfig,
        optionsDropdown: options,
        loading,
      },
    } as IInputFieldsConfig;

    queueMicrotask(() => this.changeDetectorRef.detectChanges());
  }

  private updateSelectedAdvanceMeta(): void {
    const tracked = this.trackedSettleInputs;
    if (!tracked || !this.form) {
      return;
    }

    const { advanceNumber } = tracked.getValues();
    if (typeof advanceNumber === 'string' && advanceNumber.length > 0) {
      const matched = getMappedValueFromArrayOfObjects(
        this.advanceOptions,
        advanceNumber,
        'value',
        'data'
      ) as IAdvancePaymentDropdownRecordDto['meta'] | undefined;
      this.selectedAdvanceMeta.set(matched ?? null);
      this.applySettleAmountCap(matched?.maxSettleableAmount);
      return;
    }

    this.selectedAdvanceMeta.set(null);
    this.applySettleAmountCap(null);
  }

  private applySettleAmountCap(maxSettleableAmount: unknown): void {
    const maxAmount = parseAdvancePaymentAmount(maxSettleableAmount);
    const amountControl = this.form.formGroup.get('amount');
    const validators = [Validators.required, Validators.min(0.01)];
    if (maxAmount !== null && maxAmount > 0) {
      validators.push(Validators.max(maxAmount));
    }
    amountControl?.setValidators(validators);
    amountControl?.updateValueAndValidity({ emitEvent: false });

    const base = this.form.fieldConfigs.amount;
    this.form.fieldConfigs.amount = {
      ...base,
      numberConfig: {
        ...base.numberConfig,
        maximumBoundaryValue: maxAmount ?? undefined,
      },
    } as IInputFieldsConfig;

    if (maxAmount !== null && maxAmount > 0) {
      const current = parseAdvancePaymentAmount(amountControl?.value);
      if (current === null) {
        this.form.patch({ amount: maxAmount });
      } else if (current > maxAmount) {
        this.form.patch({ amount: maxAmount });
      }
    }

    queueMicrotask(() => this.changeDetectorRef.detectChanges());
  }

  onDialogAccept(): void {
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    const {
      invoiceNumber: invoiceId,
      advanceNumber,
      amount,
    } = this.form.getData();
    if (!invoiceId) {
      this.notificationService.error(
        FORM_VALIDATION_MESSAGES.SOMETHING_WENT_WRONG
      );
      return;
    }
    this.executeSettleAction(invoiceId, { advanceNumber, amount });
  }

  private executeSettleAction(
    invoiceId: string,
    formData: ISettleAdvanceInvoiceFormDto
  ): void {
    this.loadingService.show({
      title: 'Settling advance',
      message:
        "We're applying this advance against the invoice. This will just take a moment.",
    });
    this.form.disable();

    this.invoiceService
      .settleAdvance(invoiceId, formData)
      .pipe(
        finalize(() => {
          this.loadingService.hide();
          this.isSubmitting.set(false);
          this.form.enable();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: ISettleAdvanceInvoiceResponseDto) => {
          this.notificationService.success(response.message);
          this.onSuccess()();
          this.confirmationDialogService.closeDialog();
        },
        error: error => {
          this.logger.error('Failed to settle advance', error);
        },
      });
  }
}
