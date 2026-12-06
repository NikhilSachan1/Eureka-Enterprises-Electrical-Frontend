import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { FormBase } from '@shared/base/form.base';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { FORM_VALIDATION_MESSAGES } from '@shared/constants';
import { ConfirmationDialogService } from '@shared/services';
import { IDialogActionHandler } from '@shared/types';
import { finalize } from 'rxjs';
import { EDIT_PAYMENT_SHEET_ITEM_PAYMENT_FORM_CONFIG } from '../../config/form/edit-payment-sheet-item-payment.config';
import { PaymentSheetService } from '../../services/payment-sheet.service';
import {
  IEditPaymentSheetItemPaymentFormDto,
  IEditPaymentSheetItemPaymentResponseDto,
} from '../../types/payment-sheet.dto';
import { IPaymentSheetDetailItemRow } from '../../types/payment-sheet-detail.interface';
import { isPaymentSheetItemPaidInCash } from '../../utils/payment-sheet-table-row.util';

/**
 * Corrects the UTR, paid date and paid-from account of a paid line (a mistake typed at Record
 * Payment). The backend also corrects the ledger entry / bank transfer behind it; amounts stay.
 */
@Component({
  selector: 'app-edit-payment-sheet-item-payment',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [InputFieldComponent, ReactiveFormsModule],
  templateUrl: './edit-payment-sheet-item-payment.component.html',
})
export class EditPaymentSheetItemPaymentComponent
  extends FormBase<IEditPaymentSheetItemPaymentFormDto>
  implements OnInit, IDialogActionHandler
{
  private readonly paymentSheetService = inject(PaymentSheetService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord =
    input.required<IPaymentSheetDetailItemRow[]>();
  protected readonly paymentSheetId = input.required<string>();
  protected readonly onSuccess = input.required<() => void>();

  protected isCash = false;
  private itemId?: string;

  ngOnInit(): void {
    const [row] = this.selectedRecord() ?? [];
    if (!row?.id) {
      this.notificationService.error(
        FORM_VALIDATION_MESSAGES.SOMETHING_WENT_WRONG
      );
      this.logger.error(
        'Selected payment sheet item is required to change its payment details'
      );
      return;
    }

    this.itemId = row.id;
    this.isCash = isPaymentSheetItemPaidInCash(row);
    this.form =
      this.formService.createForm<IEditPaymentSheetItemPaymentFormDto>(
        EDIT_PAYMENT_SHEET_ITEM_PAYMENT_FORM_CONFIG,
        {
          destroyRef: this.destroyRef,
          defaultValues: {
            paidDate: row.paidAt ? new Date(row.paidAt) : undefined,
            ...(row.utrNumber ? { transactionId: row.utrNumber } : {}),
            ...(row.paidFromAccountId
              ? { paidFromAccount: row.paidFromAccountId }
              : {}),
          },
          context: { isCash: this.isCash },
        }
      );
  }

  onDialogAccept(): void {
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    if (!this.itemId) {
      return;
    }

    this.loadingService.show({
      title: 'Updating payment details',
      message:
        "We're correcting the payment details and the entry behind them. Amounts stay as they are.",
    });
    this.form.disable();

    const formData = this.form.getData();
    this.paymentSheetService
      .editPaymentSheetItemPayment(
        this.paymentSheetId(),
        this.itemId,
        this.isCash
          ? { ...formData, transactionId: null, paidFromAccount: null }
          : formData
      )
      .pipe(
        finalize(() => {
          this.loadingService.hide();
          this.isSubmitting.set(false);
          this.form.enable();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IEditPaymentSheetItemPaymentResponseDto) => {
          this.notificationService.success(response.message);
          this.onSuccess()();
          this.confirmationDialogService.closeDialog();
        },
        error: error => {
          this.logger.error('Failed to update payment details', error);
          const reason = error?.error?.message;
          this.notificationService.error(
            typeof reason === 'string'
              ? reason
              : 'Could not update the payment details.'
          );
        },
      });
  }
}
