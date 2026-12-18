import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { FORM_VALIDATION_MESSAGES } from '@shared/constants';
import { ConfirmationDialogService } from '@shared/services';
import { IDialogActionHandler } from '@shared/types';
import { REJECT_ADVANCE_LOSS_FORM_CONFIG } from '../../config/form/reject-advance-loss.config';
import { AdvanceLossService } from '../../services/advance-loss.service';
import {
  IRejectAdvanceLossFormDto,
  IRejectAdvanceLossResponseDto,
} from '../../types/advance-loss.dto';

/** Rejects a pending loss, or reverses an approved one (its amount opens on the advance again). */
import { IAdvanceLossRef } from '../../types/advance-loss.interface';

@Component({
  selector: 'app-reject-advance-loss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [InputFieldComponent, ReactiveFormsModule],
  templateUrl: './reject-advance-loss.component.html',
  styleUrl: './reject-advance-loss.component.scss',
})
export class RejectAdvanceLossComponent
  extends FormBase<IRejectAdvanceLossFormDto>
  implements OnInit, IDialogActionHandler
{
  private readonly advanceLossService = inject(AdvanceLossService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord = input.required<IAdvanceLossRef[]>();
  protected readonly onSuccess = input.required<() => void>();

  ngOnInit(): void {
    if (!this.selectedRecord()?.length) {
      this.notificationService.error(
        FORM_VALIDATION_MESSAGES.SOMETHING_WENT_WRONG
      );
      this.logger.error('Reject advance loss: no record selected');
      return;
    }
    this.form = this.formService.createForm<IRejectAdvanceLossFormDto>(
      REJECT_ADVANCE_LOSS_FORM_CONFIG,
      { destroyRef: this.destroyRef }
    );
  }

  onDialogAccept(): void {
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    const lossId = this.selectedRecord()[0].id;
    this.loadingService.show({
      title: 'Rejecting loss',
      message: "We're rejecting the loss. This will just take a moment.",
    });
    this.form.disable();

    this.advanceLossService
      .rejectAdvanceLoss(this.form.getData(), lossId)
      .pipe(
        finalize(() => {
          this.loadingService.hide();
          this.isSubmitting.set(false);
          this.form.enable();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: IRejectAdvanceLossResponseDto) => {
          this.notificationService.success(response.message);
          this.onSuccess()();
          this.confirmationDialogService.closeDialog();
        },
        error: error => {
          this.logger.error('Failed to reject advance loss', error);
          this.notificationService.error('Failed to reject the loss.');
        },
      });
  }
}
