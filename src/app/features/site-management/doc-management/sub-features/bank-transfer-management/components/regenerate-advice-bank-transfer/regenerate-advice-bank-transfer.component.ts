import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LoggerService } from '@core/services';
import { FORM_VALIDATION_MESSAGES } from '@shared/constants';
import {
  ConfirmationDialogService,
  LoadingService,
  NotificationService,
} from '@shared/services';
import { IDialogActionHandler } from '@shared/types';
import { finalize } from 'rxjs';
import { BankTransferService } from '../../services/bank-transfer.service';
import {
  IBankTransferGetBaseResponseDto,
  IRegenerateAdviceBankTransferResponseDto,
} from '../../types/bank-transfer.dto';

/**
 * Confirms rebuilding one bank transfer's payment advice PDF from current data — same reference
 * number, refreshed content (payment history, balances).
 */
@Component({
  selector: 'app-regenerate-advice-bank-transfer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  templateUrl: './regenerate-advice-bank-transfer.component.html',
  styleUrl: './regenerate-advice-bank-transfer.component.scss',
})
export class RegenerateAdviceBankTransferComponent
  implements OnInit, IDialogActionHandler
{
  private readonly bankTransferService = inject(BankTransferService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly loadingService = inject(LoadingService);
  private readonly notificationService = inject(NotificationService);
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly selectedRecord =
    input.required<IBankTransferGetBaseResponseDto[]>();
  protected readonly onSuccess = input.required<() => void>();

  private bankTransferId?: string;

  ngOnInit(): void {
    const [row] = this.selectedRecord() ?? [];
    if (!row) {
      this.notificationService.error(
        FORM_VALIDATION_MESSAGES.SOMETHING_WENT_WRONG
      );
      this.logger.error(
        'Selected record is required to regenerate a payment advice but was not provided'
      );
      return;
    }
    this.bankTransferId = row.id;
  }

  onDialogAccept(): void {
    if (!this.bankTransferId) {
      return;
    }
    this.executeRegenerate(this.bankTransferId);
  }

  private executeRegenerate(bankTransferId: string): void {
    this.loadingService.show({
      title: 'Regenerating payment advice',
      message:
        "We're rebuilding the payment advice PDF with the latest details. This can take a few seconds.",
    });

    this.bankTransferService
      .regenerateBankTransferAdvice(bankTransferId)
      .pipe(
        finalize(() => {
          this.loadingService.hide();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IRegenerateAdviceBankTransferResponseDto) => {
          this.notificationService.success(response.message);
          this.onSuccess()();
          this.confirmationDialogService.closeDialog();
        },
        error: error => {
          this.logger.error('Failed to regenerate payment advice', error);
          this.notificationService.error(
            'Failed to regenerate the payment advice.'
          );
        },
      });
  }
}
