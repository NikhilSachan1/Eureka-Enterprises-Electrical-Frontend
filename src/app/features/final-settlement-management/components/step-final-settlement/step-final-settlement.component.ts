import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { NgClass } from '@angular/common';
import { AppPermissionService } from '@core/services/app-permission.service';
import { ICONS } from '@shared/constants';
import { ButtonComponent } from '@shared/components/button/button.component';
import { StatusPillJobApplicationComponent } from '@features/recruitment-shared/components/status-pill-job-application/status-pill-job-application.component';
import { SETTLEMENT_STEP_MARKER } from '../../constants/final-settlement-page.constants';
import { EFinalSettlementAction } from '../../types/final-settlement.enum';
import {
  ISettlementLink,
  ISettlementStepView,
} from '../../types/final-settlement.interface';
import { MoneyFinalSettlementComponent } from '../money-final-settlement/money-final-settlement.component';

/** One line of the checklist; it opens to its rows and the buttons to handle them. */
@Component({
  selector: 'app-step-final-settlement',
  imports: [
    NgClass,
    ButtonComponent,
    MoneyFinalSettlementComponent,
    StatusPillJobApplicationComponent,
  ],
  templateUrl: './step-final-settlement.component.html',
  styleUrl: './step-final-settlement.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepFinalSettlementComponent {
  private readonly appPermissionService = inject(AppPermissionService);

  protected readonly icons = ICONS;

  readonly step = input.required<ISettlementStepView>();
  readonly isOpen = input(false);
  readonly toggled = output<void>();
  readonly linkOpened = output<ISettlementLink>();
  readonly actionOpened = output<EFinalSettlementAction>();

  protected readonly link = computed(() => {
    const { link } = this.step();
    return link && this.appPermissionService.hasAnyPermission(link.permission)
      ? link
      : null;
  });
  protected readonly actions = computed(() =>
    this.step().actions.filter(({ button }) =>
      this.appPermissionService.hasAnyPermission(button.permission ?? [])
    )
  );
  protected readonly canOpen = computed(
    () =>
      !!(
        this.step().items.length > 0 ||
        this.step().money !== null ||
        this.link() !== null ||
        this.actions().length
      )
  );
  protected readonly marker = computed(() => {
    const { isDone, open, icon } = this.step();
    if (isDone) {
      return SETTLEMENT_STEP_MARKER.DONE;
    }
    const box = open
      ? SETTLEMENT_STEP_MARKER.OPEN_BOX
      : SETTLEMENT_STEP_MARKER.IDLE_BOX;
    return { icon, box };
  });
}
