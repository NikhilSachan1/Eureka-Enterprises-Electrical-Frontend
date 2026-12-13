import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgClass } from '@angular/common';
import { JOURNEY_STEP_STYLES } from '../../constants/application-journey.constants';
import { IJourneyStep } from '../../types/application-journey.interface';

/** The steps of an application in a row: done, where it is now, what comes next. */
@Component({
  selector: 'app-application-journey',
  imports: [NgClass],
  templateUrl: './application-journey.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApplicationJourneyComponent {
  readonly steps = input.required<IJourneyStep[]>();

  protected readonly styles = JOURNEY_STEP_STYLES;
}
