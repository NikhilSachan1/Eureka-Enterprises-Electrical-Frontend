import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { NgClass } from '@angular/common';
import { JOB_APPLICATION_STAGE_TONE_STYLE } from '../../constants/job-application-stage.constants';
import { EJobApplicationStageTone } from '../../types/job-application.enum';

/** A coloured status pill with a dot; every tone has a colour, so no status shows grey by mistake. */
@Component({
  selector: 'app-status-pill-job-application',
  imports: [NgClass],
  template: `
    <span
      class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold"
      [ngClass]="style().pill"
    >
      <span
        class="h-1.5 w-1.5 rounded-full"
        [ngClass]="style().dot"
      ></span>
      {{ label() }}
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusPillJobApplicationComponent {
  readonly label = input.required<string>();
  readonly tone = input.required<EJobApplicationStageTone>();

  protected readonly style = computed(
    () => JOB_APPLICATION_STAGE_TONE_STYLE[this.tone()]
  );
}
