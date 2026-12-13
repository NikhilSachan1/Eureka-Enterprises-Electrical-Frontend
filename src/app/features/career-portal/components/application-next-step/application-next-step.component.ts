import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgClass } from '@angular/common';
import { NEXT_STEP_TONE_STYLES } from '@features/recruitment-shared/constants/application-journey.constants';
import { INextStep } from '@features/recruitment-shared/types/application-journey.interface';

/** "What happens now": who has to act, and what to do. Buttons go in as content. */
@Component({
  selector: 'app-application-next-step',
  imports: [NgClass],
  templateUrl: './application-next-step.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApplicationNextStepComponent {
  readonly step = input.required<INextStep>();

  protected readonly styles = NEXT_STEP_TONE_STYLES;
}
