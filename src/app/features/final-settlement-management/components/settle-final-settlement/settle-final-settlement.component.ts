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
import { buildSettleLedgerFormConfig } from '../../config/form/final-settlement-form.config';
import {
  FINAL_SETTLEMENT_LOADING,
  SETTLEMENT_ACTION_LEDGER,
} from '../../constants/final-settlement.constants';
import { IFinalSettlementDto } from '../../types/final-settlement.dto';
import { EFinalSettlementAction } from '../../types/final-settlement.enum';
import { ISettleLedgerForm } from '../../types/final-settlement.interface';
import {
  actionAmount,
  toSettleLedgerRequest,
} from '../../utils/final-settlement.util';
import { SummaryFinalSettlementComponent } from '../summary-final-settlement/summary-final-settlement.component';

/** Dialog body: the bank account and date of the payment, or of the money received. */
@Component({
  selector: 'app-settle-final-settlement',
  imports: [
    ReactiveFormsModule,
    InputFieldComponent,
    SummaryFinalSettlementComponent,
  ],
  templateUrl: './settle-final-settlement.component.html',
  styleUrl: './settle-final-settlement.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettleFinalSettlementComponent
  extends FormBase<ISettleLedgerForm>
  implements OnInit
{
  private readonly finalSettlementService = inject(FinalSettlementService);
  private readonly confirmationDialogService = inject(
    ConfirmationDialogService
  );

  protected readonly selectedRecord = input.required<IFinalSettlementDto[]>();
  protected readonly onSuccess = input<() => void>();

  protected readonly settlementAction =
    input.required<EFinalSettlementAction>();

  protected readonly target = computed(() => this.selectedRecord()[0]);
  /** The balance: + is paid to the employee, − received from them. */
  private readonly amount = computed(() =>
    actionAmount(this.target(), this.settlementAction())
  );

  ngOnInit(): void {
    this.form = this.formService.createForm<ISettleLedgerForm>(
      buildSettleLedgerFormConfig(
        this.target().lastWorkingDate,
        this.amount() < 0
      ),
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
    const ledger = SETTLEMENT_ACTION_LEDGER[this.settlementAction()];
    if (!ledger) {
      return;
    }
    const body = toSettleLedgerRequest(this.form.getData(), this.amount());
    this.loadingService.show(FINAL_SETTLEMENT_LOADING.SETTLE);
    this.form.disable();
    this.finalSettlementService
      .settleLedger(this.target().id, ledger, body)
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
          this.logger.error('Failed to settle the ledger', error),
      });
  }
}
