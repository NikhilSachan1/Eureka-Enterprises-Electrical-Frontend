import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { IFinalSettlementDto } from '../../types/final-settlement.dto';
import { EFinalSettlementAction } from '../../types/final-settlement.enum';
import {
  actionAmount,
  employeeInfo,
  toAmountView,
} from '../../utils/final-settlement.util';

/** Whose settlement it is, and the amount the action is about: the top of the dialogs. */
@Component({
  selector: 'app-summary-final-settlement',
  imports: [],
  templateUrl: './summary-final-settlement.component.html',
  styleUrl: './summary-final-settlement.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SummaryFinalSettlementComponent {
  readonly settlement = input.required<IFinalSettlementDto>();
  readonly action = input.required<EFinalSettlementAction>();

  protected readonly info = computed(() => employeeInfo(this.settlement()));
  protected readonly amount = computed(() =>
    toAmountView(actionAmount(this.settlement(), this.action()))
  );
}
