import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { defer, finalize, of, switchMap } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { FORM_VALIDATION_MESSAGES } from '@shared/constants';
import {
  AttachmentsService,
  ConfirmationDialogService,
} from '@shared/services';
import {
  IDialogActionHandler,
  IFinancialFileUploadResponseDto,
} from '@shared/types';
import {
  BookPaymentInvoiceSummaryComponent,
  IDocMetricSummaryRow,
} from '@features/site-management/doc-management/sub-features/book-payment-management/components/book-payment-invoice-summary/book-payment-invoice-summary.component';
import { getRecordAdvanceReceiptFormConfig } from '../../config/form/record-advance-receipt.config';
import { AdvancePaymentService } from '../../services/advance-payment.service';
import { IAdvancePaymentGetBaseResponseDto } from '../../types/advance-payment.dto';
import { IRecordAdvanceReceiptUIFormDto } from '../../types/advance-payment.interface';
import { advanceReceiptRemaining } from '../../utils/advance-payment-table-row.util';

/**
 * Money a contractor paid against an approved contractor advance, opened from the advance's
 * "Record Receipt" row action. Saved as a contractor-side bank transfer received linked to the
 * advance; can be recorded in parts. The amount starts at, and is capped by, what is still to come.
 */
@Component({
  selector: 'app-record-advance-receipt',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    InputFieldComponent,
    ReactiveFormsModule,
    BookPaymentInvoiceSummaryComponent,
  ],
  templateUrl: './record-advance-receipt.component.html',
  styleUrl: './record-advance-receipt.component.scss',
})
export class RecordAdvanceReceiptComponent
  extends FormBase<IRecordAdvanceReceiptUIFormDto>
  implements OnInit, IDialogActionHandler
{
  private readonly advancePaymentService = inject(AdvancePaymentService);
  private readonly attachmentsService = inject(AttachmentsService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord =
    input.required<IAdvancePaymentGetBaseResponseDto[]>();
  protected readonly onSuccess = input.required<() => void>();

  protected readonly advance = computed(
    (): IAdvancePaymentGetBaseResponseDto | undefined =>
      this.selectedRecord()?.[0]
  );

  protected readonly summaryRows = computed((): IDocMetricSummaryRow[] => {
    const advance = this.advance();
    if (!advance) {
      return [];
    }
    return [
      {
        title: `Advance ${advance.advanceNumber ?? ''}`.trim(),
        items: [
          { label: 'Amount', value: advance.amount, tone: 'total' },
          {
            label: 'Received',
            value: advance.paidAmount ?? 0,
            tone: 'paid',
          },
          {
            label: 'Still to receive',
            value: advanceReceiptRemaining(advance),
            tone: 'remaining',
          },
        ],
      },
    ];
  });

  ngOnInit(): void {
    const advance = this.advance();
    if (!advance) {
      this.notificationService.error(
        FORM_VALIDATION_MESSAGES.SOMETHING_WENT_WRONG
      );
      this.logger.error('Record advance receipt: no advance selected');
      return;
    }
    const remaining = advanceReceiptRemaining(advance);
    // Taken before the form sets its latest allowed date, so today is never past it.
    const today = new Date();

    this.form = this.formService.createForm<IRecordAdvanceReceiptUIFormDto>(
      getRecordAdvanceReceiptFormConfig(),
      {
        destroyRef: this.destroyRef,
        defaultValues: {
          transferDate: today,
          amount: remaining > 0 ? remaining : undefined,
        },
      }
    );

    // Cannot go past the advance amount; the server checks again on save.
    const amountControl = this.form.formGroup.get('amount');
    amountControl?.addValidators(Validators.max(remaining));
    amountControl?.updateValueAndValidity({ emitEvent: false });
  }

  onDialogAccept(): void {
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    const formData = this.form.getData();
    const files = formData.proofAttachment as File[] | undefined;
    const advancePaymentId = this.selectedRecord()[0].id;

    this.loadingService.show({
      title: 'Recording receipt',
      message:
        'Please wait while we record the money received as a bank transfer.',
    });
    this.form.disable();

    defer(() =>
      files?.length
        ? this.attachmentsService.uploadFinancialDocument(files[0])
        : of<IFinancialFileUploadResponseDto | null>(null)
    )
      .pipe(
        switchMap(upload =>
          this.advancePaymentService.addAdvanceReceipt({
            advancePaymentId,
            transferDate: formData.transferDate,
            amount: formData.amount,
            utrNumber: formData.utrNumber ?? '',
            receivedInAccount: formData.receivedInAccount ?? '',
            fileKey: upload?.fileKey ?? null,
            fileName: upload?.fileName ?? null,
            remarks: formData.remarks ?? null,
          })
        ),
        finalize(() => {
          this.loadingService.hide();
          this.isSubmitting.set(false);
          this.form.enable();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: response => {
          this.notificationService.success(response.message);
          this.onSuccess()();
          this.confirmationDialogService.closeDialog();
        },
        error: error => {
          this.logger.error('Failed to record advance receipt', error);
          this.notificationService.error(
            'Could not record the receipt. Please try again.'
          );
        },
      });
  }
}
