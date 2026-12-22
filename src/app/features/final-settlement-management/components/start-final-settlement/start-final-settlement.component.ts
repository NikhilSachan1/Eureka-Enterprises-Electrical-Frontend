import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import { ConfirmationDialogService } from '@shared/services';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { SectionLoaderComponent } from '@shared/components/section-loader/section-loader.component';
import { FinalSettlementService } from '../../services/final-settlement.service';
import { buildStartFinalSettlementFormConfig } from '../../config/form/final-settlement-form.config';
import { FINAL_SETTLEMENT_LOADING } from '../../constants/final-settlement.constants';
import { IStartFinalSettlementForm } from '../../types/final-settlement.interface';
import { toLeavingOptions } from '../../utils/final-settlement.util';

/** Dialog body: pick an employee who is leaving and start their settlement. */
@Component({
  selector: 'app-start-final-settlement',
  imports: [ReactiveFormsModule, InputFieldComponent, SectionLoaderComponent],
  templateUrl: './start-final-settlement.component.html',
  styleUrl: './start-final-settlement.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StartFinalSettlementComponent
  extends FormBase<IStartFinalSettlementForm>
  implements OnInit
{
  private readonly finalSettlementService = inject(FinalSettlementService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly onSuccess = input<() => void>();
  protected readonly isLoading = signal(true);

  ngOnInit(): void {
    this.finalSettlementService
      .getCandidates()
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: candidates => {
          this.form = this.formService.createForm<IStartFinalSettlementForm>(
            buildStartFinalSettlementFormConfig(toLeavingOptions(candidates)),
            { destroyRef: this.destroyRef }
          );
        },
        error: (error: unknown) =>
          this.logger.error('Failed to load the leaving employees', error),
      });
  }

  onDialogAccept(): void {
    if (!this.form) {
      return;
    }
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    const { userId } = this.form.getData();
    this.loadingService.show(FINAL_SETTLEMENT_LOADING.START);
    this.form.disable();
    this.finalSettlementService
      .start({ userId: userId ?? '' })
      .pipe(
        finalize(() => {
          this.loadingService.hide();
          this.isSubmitting.set(false);
          this.form.enable();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: response => {
          this.markSaved();
          this.notificationService.success(response.message);
          this.onSuccess()?.();
          this.confirmationDialogService.closeDialog();
        },
        error: (error: unknown) =>
          this.logger.error('Failed to start the settlement', error),
      });
  }
}
