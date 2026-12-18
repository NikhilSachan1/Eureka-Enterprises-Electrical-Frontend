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
import { IDeleteAdvanceLossResponseDto } from '../../types/advance-loss.dto';

import { IAdvanceLossRef } from '../../types/advance-loss.interface';

@Component({
  selector: 'app-delete-advance-loss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  templateUrl: './delete-advance-loss.component.html',
  styleUrl: './delete-advance-loss.component.scss',
})
export class DeleteAdvanceLossComponent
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
      this.logger.error('Delete advance loss: no record selected');
      return;
    }
    this.lossId = row.id;
  }

  onDialogAccept(): void {
    if (!this.lossId) {
      return;
    }
    this.loadingService.show({
      title: 'Deleting loss',
      message: "We're removing the loss. This will just take a moment.",
    });

    this.advanceLossService
      .deleteAdvanceLoss(this.lossId)
      .pipe(
        finalize(() => this.loadingService.hide()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IDeleteAdvanceLossResponseDto) => {
          this.notificationService.success(response.message);
          this.onSuccess()();
          this.confirmationDialogService.closeDialog();
        },
        error: error => {
          this.logger.error('Failed to delete advance loss', error);
          this.notificationService.error('Failed to delete the loss.');
        },
      });
  }
}
