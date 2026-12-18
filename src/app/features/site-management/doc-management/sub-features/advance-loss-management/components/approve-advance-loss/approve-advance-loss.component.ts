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
import { AdvanceLossService } from '../../services/advance-loss.service';
import { IApproveAdvanceLossResponseDto } from '../../types/advance-loss.dto';

import { IAdvanceLossRef } from '../../types/advance-loss.interface';

@Component({
  selector: 'app-approve-advance-loss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  templateUrl: './approve-advance-loss.component.html',
  styleUrl: './approve-advance-loss.component.scss',
})
export class ApproveAdvanceLossComponent
  implements OnInit, IDialogActionHandler
{
  private readonly advanceLossService = inject(AdvanceLossService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );
  private readonly loadingService = inject(LoadingService);
  private readonly notificationService = inject(NotificationService);
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly selectedRecord = input.required<IAdvanceLossRef[]>();
  protected readonly onSuccess = input.required<() => void>();

  private lossId?: string;

  ngOnInit(): void {
    const [row] = this.selectedRecord() ?? [];
    if (!row) {
      this.notificationService.error(
        FORM_VALIDATION_MESSAGES.SOMETHING_WENT_WRONG
      );
      this.logger.error('Approve advance loss: no record selected');
      return;
    }
    this.lossId = row.id;
  }

  onDialogAccept(): void {
    if (!this.lossId) {
      return;
    }
    this.loadingService.show({
      title: 'Approving loss',
      message:
        "We're closing the advance balance. This will just take a moment.",
    });

    this.advanceLossService
      .approveAdvanceLoss({}, this.lossId)
      .pipe(
        finalize(() => this.loadingService.hide()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IApproveAdvanceLossResponseDto) => {
          this.notificationService.success(response.message);
          this.onSuccess()();
          this.confirmationDialogService.closeDialog();
        },
        error: error => {
          this.logger.error('Failed to approve advance loss', error);
          this.notificationService.error('Failed to approve the loss.');
        },
      });
  }
}
