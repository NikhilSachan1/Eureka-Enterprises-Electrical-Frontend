import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { formatOfferDay } from '@features/recruitment-shared/utils/candidate-offer.util';
import { RESIGNATION_TEXT } from '../../constants/resignation.constants';
import { IResignationGetBaseResponseDto } from '../../types/resignation.dto';
import {
  isTermination,
  reasonLabel,
  recordedOn,
} from '../../utils/resignation.util';

/** Who leaves, since when, why, and the last day they asked for: the top of HR's dialogs. */
@Component({
  selector: 'app-summary-resignation',
  imports: [],
  templateUrl: './summary-resignation.component.html',
  styleUrl: './summary-resignation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SummaryResignationComponent {
  readonly resignation = input.required<IResignationGetBaseResponseDto>();

  protected readonly text = RESIGNATION_TEXT.CARD;
  protected readonly employeeInfo = computed(() => {
    const { employeeCode, designation } = this.resignation().employee;
    return [employeeCode, designation].filter(Boolean).join(' · ');
  });
  protected readonly reason = computed(() => reasonLabel(this.resignation()));
  protected readonly submittedOn = computed(() =>
    recordedOn(this.resignation())
  );
  /** Null for a termination: the employee asked for nothing. */
  protected readonly askedDay = computed(() => {
    const resignation = this.resignation();
    return isTermination(resignation)
      ? null
      : formatOfferDay(resignation.requestedLastDate);
  });
}
