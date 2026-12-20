import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { NgClass } from '@angular/common';
import { JOB_APPLICATION_STAGE_TONE_STYLE } from '../../constants/recruitment-card.constants';
import { EJobApplicationStageTone } from '../../types/recruitment-card.enum';

/** A coloured status pill with a dot; every tone has a colour, so no status shows grey by mistake. */
@Component({
  selector: 'app-status-pill-job-application',
  imports: [NgClass],
  templateUrl: './status-pill-job-application.component.html',
  styleUrl: './status-pill-job-application.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusPillJobApplicationComponent {
  readonly label = input.required<string>();
  readonly tone = input.required<EJobApplicationStageTone>();

  protected readonly style = computed(
    () => JOB_APPLICATION_STAGE_TONE_STYLE[this.tone()]
  );
}
