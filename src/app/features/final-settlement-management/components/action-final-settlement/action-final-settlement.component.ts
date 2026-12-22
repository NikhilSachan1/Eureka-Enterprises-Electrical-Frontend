import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { FormBase } from '@shared/base/form.base';
import { ConfirmationDialogService } from '@shared/services';
import { InputFieldComponent } from '@shared/components/input-field/input-field.component';
import { FinalSettlementService } from '../../services/final-settlement.service';
import { buildActionFinalSettlementFormConfig } from '../../config/form/final-settlement-form.config';
import { FINAL_SETTLEMENT_LOADING } from '../../constants/final-settlement.constants';
import { IFinalSettlementDto } from '../../types/final-settlement.dto';
import { EFinalSettlementAction } from '../../types/final-settlement.enum';
import {
  IActionFinalSettlementForm,
  TSettlementNoteAction,
} from '../../types/final-settlement.interface';
import { SummaryFinalSettlementComponent } from '../summary-final-settlement/summary-final-settlement.component';

/** Dialog body to make the payslip, add to the expense ledger, close or cancel. */
@Component({
  selector: 'app-action-final-settlement',
  imports: [
    ReactiveFormsModule,
    InputFieldComponent,
    SummaryFinalSettlementComponent,
  ],
  templateUrl: './action-final-settlement.component.html',
  styleUrl: './action-final-settlement.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActionFinalSettlementComponent
  extends FormBase<IActionFinalSettlementForm>
  implements OnInit
{
  private readonly finalSettlementService = inject(FinalSettlementService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord = input.required<IFinalSettlementDto[]>();
  protected readonly settlementAction = input.required<TSettlementNoteAction>();
  protected readonly onSuccess = input<() => void>();

  protected readonly target = computed(() => this.selectedRecord()[0]);
  protected readonly hasNote = computed(
    () =>
      this.settlementAction() === EFinalSettlementAction.CLOSE ||
      this.settlementAction() === EFinalSettlementAction.CANCEL
  );

  ngOnInit(): void {
    this.form = this.formService.createForm<IActionFinalSettlementForm>(
      buildActionFinalSettlementFormConfig(this.settlementAction()),
      { destroyRef: this.destroyRef }
    );
  }

  onDialogAccept(): void {
    if (!this.form) {
      return;
    }
    super.onSubmit();
  }

  protected override handleSubmit(): void {
    const action = this.settlementAction();
    const { note } = this.form.getData();
    this.loadingService.show(FINAL_SETTLEMENT_LOADING.ACTION[action]);
    this.form.disable();
    this.finalSettlementService
      .act(action, this.target().id, note)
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
          this.logger.error('Settlement action failed', error),
      });
  }
}
